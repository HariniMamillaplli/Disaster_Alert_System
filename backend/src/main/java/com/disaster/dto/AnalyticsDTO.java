package com.disaster.dto;



import lombok.Data;
import java.util.Map;

@Data
public class AnalyticsDTO {
    // Disaster statistics
    private Long totalDisasters;
    private Long activeDisasters;
    private Map<String, Long> disastersByType;
    private Map<String, Long> disastersBySeverity;
    
    // Alert statistics
    private Long totalAlerts;
    private Long activeAlerts;
    private Map<String, Long> alertsByType;
    
    // Task statistics
    private Long totalTasks;
    private Long completedTasks;
    private Long pendingTasks;
    private Long ongoingTasks;
    
    // Response metrics
    private Double averageResponseTime;
    private Map<String, Object> regionalStats;
    
    // User statistics
    private Long totalUsers;
    private Long activeResponders;
    
    // Timeline data
    private Map<String, Long> disasterTimeline;
    private Map<String, Double> responseTimeline;
}
