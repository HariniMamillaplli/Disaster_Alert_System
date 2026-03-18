package com.disaster.service;


import com.disaster.dto.AnalyticsDTO;
import com.disaster.model.Disaster;
import com.disaster.model.User;
import com.disaster.model.Task;
import com.disaster.repository.AlertRepository;
import com.disaster.repository.DisasterRepository;
import com.disaster.repository.TaskRepository;
import com.disaster.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AnalyticsService {
    
    private final DisasterRepository disasterRepository;
    private final AlertRepository alertRepository;
    private final TaskRepository taskRepository;
    private final UserRepository userRepository;
    
    public AnalyticsDTO getDashboardAnalytics() {
        AnalyticsDTO analytics = new AnalyticsDTO();
        
        // Disaster statistics
        analytics.setTotalDisasters(disasterRepository.count());
        analytics.setActiveDisasters((long) disasterRepository.findByStatus("ACTIVE").size());
        analytics.setDisastersByType(getDisastersByType());
        analytics.setDisastersBySeverity(getDisastersBySeverity());
        
        // Alert statistics
        analytics.setTotalAlerts(alertRepository.count());
        analytics.setActiveAlerts((long) alertRepository.findByActiveTrue().size());
        analytics.setAlertsByType(getAlertsByType());
        
        // Task statistics
        analytics.setTotalTasks(taskRepository.count());
        analytics.setCompletedTasks((long) taskRepository.findByStatus("COMPLETED").size());
        analytics.setPendingTasks((long) taskRepository.findByStatus("PENDING").size());
        analytics.setOngoingTasks((long) taskRepository.findByStatus("ONGOING").size());
        
        // Response metrics
        analytics.setAverageResponseTime(taskRepository.getAverageResponseTime());
        analytics.setRegionalStats(getRegionalStats());
        
        // User statistics
        analytics.setTotalUsers(userRepository.count());
        analytics.setActiveResponders((long) userRepository.findActiveResponders().size());
        
        // Timeline data
        analytics.setDisasterTimeline(getDisasterTimeline());
        analytics.setResponseTimeline(getResponseTimeline());
        
        return analytics;
    }
    
    public Map<String, Long> getDisastersByType() {
        List<Object[]> results = disasterRepository.countByType();
        return results.stream()
                .collect(Collectors.toMap(
                        r -> (String) r[0],
                        r -> (Long) r[1]
                ));
    }
    
    public Map<String, Long> getDisastersBySeverity() {
        List<Object[]> results = disasterRepository.countBySeverity();
        return results.stream()
                .collect(Collectors.toMap(
                        r -> (String) r[0],
                        r -> (Long) r[1]
                ));
    }
    
    public Map<String, Long> getAlertsByType() {
        List<Object[]> results = alertRepository.countByDisasterType();
        return results.stream()
                .collect(Collectors.toMap(
                        r -> (String) r[0],
                        r -> (Long) r[1]
                ));
    }
    
    private Map<String, Object> getRegionalStats() {
        Map<String, Object> stats = new HashMap<>();
        List<Object[]> results = taskRepository.getRegionalStats();
        
        for (Object[] result : results) {
            Map<String, Object> regionStats = new HashMap<>();
            regionStats.put("totalTasks", result[1]);
            regionStats.put("avgResponseTime", result[2]);
            stats.put((String) result[0], regionStats);
        }
        
        return stats;
    }
    
    private Map<String, Long> getDisasterTimeline() {
        Map<String, Long> timeline = new HashMap<>();
        LocalDateTime now = LocalDateTime.now();
        
        for (int i = 6; i >= 0; i--) {
            LocalDateTime start = now.minusMonths(i).withDayOfMonth(1);
            LocalDateTime end = start.plusMonths(1).minusDays(1);
            
            List<Disaster> disasters = disasterRepository.findByDateRange(start, end);
            String month = start.format(DateTimeFormatter.ofPattern("MMM yyyy"));
            timeline.put(month, (long) disasters.size());
        }
        
        return timeline;
    }
    
    private Map<String, Double> getResponseTimeline() {
        Map<String, Double> timeline = new HashMap<>();
        LocalDateTime now = LocalDateTime.now();
        
        for (int i = 6; i >= 0; i--) {
            LocalDateTime start = now.minusMonths(i).withDayOfMonth(1);
            LocalDateTime end = start.plusMonths(1).minusDays(1);
            
            // Calculate average response time for this month
            Double avgTime = taskRepository.getAverageResponseTime(); // You might want to add date filtering here
            
            String month = start.format(DateTimeFormatter.ofPattern("MMM yyyy"));
            timeline.put(month, avgTime != null ? avgTime : 0.0);
        }
        
        return timeline;
    }
    
    public Map<String, Object> getResponderPerformance(Long responderId) {
        Map<String, Object> performance = new HashMap<>();
        
        // Get responder
        User responder = userRepository.findById(responderId)
                .orElseThrow(() -> new RuntimeException("Responder not found"));
        
        // Get tasks
        List<Task> tasks = taskRepository.findByAssignedResponder(responder);
        
        long completedTasks = tasks.stream()
                .filter(t -> "COMPLETED".equals(t.getStatus()))
                .count();
        
        long ongoingTasks = tasks.stream()
                .filter(t -> "ONGOING".equals(t.getStatus()))
                .count();
        
        double completionRate = tasks.isEmpty() ? 0 : 
            (completedTasks * 100.0) / tasks.size();
        
        performance.put("totalTasks", tasks.size());
        performance.put("completedTasks", completedTasks);
        performance.put("ongoingTasks", ongoingTasks);
        performance.put("pendingTasks", tasks.size() - completedTasks - ongoingTasks);
        performance.put("completionRate", completionRate);
        
        return performance;
    }
}
