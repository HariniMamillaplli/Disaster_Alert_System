package com.disaster.service;


import com.disaster.model.*;
import com.disaster.repository.RescueRequestRepository;
import com.disaster.repository.TaskRepository;
import com.disaster.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class RescueService {
    
    private final RescueRequestRepository rescueRequestRepository;
    private final TaskRepository taskRepository;
    private final UserRepository userRepository;
    private final SimpMessagingTemplate messagingTemplate;
    private final EmailService emailService;
    
    @Transactional
    public RescueRequest createRescueRequest(RescueRequest request, User citizen) {
        request.setCitizen(citizen);
        request.setStatus("PENDING");
        request.setCreatedAt(LocalDateTime.now());
        
        // Set priority based on severity
        if (request.getPriority() == null) {
            request.setPriority("MEDIUM");
        }
        
        RescueRequest savedRequest = rescueRequestRepository.save(request);
        
        // Notify nearby responders
        notifyNearbyResponders(savedRequest);
        
        log.info("Rescue request created by citizen: {}", citizen.getEmail());
        return savedRequest;
    }
    
    private void notifyNearbyResponders(RescueRequest request) {
        // Find nearby responders (within 50km)
        List<User> nearbyResponders = userRepository.findNearbyResponders(
            request.getLatitude(), request.getLongitude(), 50000.0);
        
        for (User responder : nearbyResponders) {
            messagingTemplate.convertAndSendToUser(
                responder.getEmail(),
                "/queue/rescue-requests",
                request
            );
        }
    }
    
    @Transactional
    public RescueRequest assignResponder(Long requestId, Long responderId) {
        RescueRequest request = rescueRequestRepository.findById(requestId)
                .orElseThrow(() -> new RuntimeException("Request not found"));
        
        User responder = userRepository.findById(responderId)
                .orElseThrow(() -> new RuntimeException("Responder not found"));
        
        request.setAssignedResponder(responder);
        request.setStatus("ASSIGNED");
        request.setAssignedAt(LocalDateTime.now());
        
        RescueRequest updatedRequest = rescueRequestRepository.save(request);
        
        // Create a task for this rescue operation
        createTaskFromRequest(updatedRequest, responder);
        
        // Notify citizen
        messagingTemplate.convertAndSendToUser(
            request.getCitizen().getEmail(),
            "/queue/rescue-updates",
            "Your rescue request has been assigned to a responder"
        );
        
        return updatedRequest;
    }
    
    @Transactional
    public Task createTaskFromRequest(RescueRequest request, User responder) {
        Task task = new Task();
        task.setTitle("Rescue Operation: " + request.getTitle());
        task.setDescription(request.getDescription());
        task.setAssignedResponder(responder);
        task.setRescueRequest(request);
        task.setStatus("PENDING");
        task.setPriority(request.getPriority());
        task.setRegion(request.getLocation());
        task.setLatitude(request.getLatitude());
        task.setLongitude(request.getLongitude());
        task.setAssignedAt(LocalDateTime.now());
        task.setCreatedAt(LocalDateTime.now());
        
        Task savedTask = taskRepository.save(task);
        
        // Notify responder
        messagingTemplate.convertAndSendToUser(
            responder.getEmail(),
            "/queue/tasks",
            savedTask
        );
        
        return savedTask;
    }
    
    @Transactional
    public Task createTask(Task task, User assignedBy) {
        task.setAssignedAt(LocalDateTime.now());
        task.setCreatedAt(LocalDateTime.now());
        task.setStatus("PENDING");
        
        Task savedTask = taskRepository.save(task);
        
        // Notify responder
        messagingTemplate.convertAndSendToUser(
            task.getAssignedResponder().getEmail(),
            "/queue/tasks",
            savedTask
        );
        
        // Send email notification
        sendTaskEmailNotification(savedTask);
        
        return savedTask;
    }
    
    private void sendTaskEmailNotification(Task task) {
        String subject = "New Task Assigned: " + task.getTitle();
        String content = buildTaskEmailContent(task);
        
        emailService.sendEmail(
            task.getAssignedResponder().getEmail(),
            subject,
            content
        );
    }
    
    private String buildTaskEmailContent(Task task) {
        StringBuilder content = new StringBuilder();
        content.append("<h1>New Task Assigned</h1>");
        content.append("<p><strong>Title:</strong> ").append(task.getTitle()).append("</p>");
        content.append("<p><strong>Priority:</strong> ").append(task.getPriority()).append("</p>");
        content.append("<p><strong>Location:</strong> ").append(task.getRegion()).append("</p>");
        content.append("<p><strong>Description:</strong> ").append(task.getDescription()).append("</p>");
        content.append("<p><strong>Assigned At:</strong> ").append(task.getAssignedAt()).append("</p>");
        return content.toString();
    }
    
    @Transactional
    public Task updateTaskProgress(Long taskId, String status, String report) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new RuntimeException("Task not found"));
        
        task.setStatus(status);
        task.setProgressReport(report);
        
        if ("ONGOING".equals(status) && task.getStartedAt() == null) {
            task.setStartedAt(LocalDateTime.now());
        } else if ("COMPLETED".equals(status)) {
            task.setCompletedAt(LocalDateTime.now());
            
            // If this task is linked to a rescue request, update that too
            if (task.getRescueRequest() != null) {
                RescueRequest request = task.getRescueRequest();
                request.setStatus("COMPLETED");
                request.setCompletedAt(LocalDateTime.now());
                rescueRequestRepository.save(request);
            }
        }
        
        Task updatedTask = taskRepository.save(task);
        
        // Notify about progress
        messagingTemplate.convertAndSend("/topic/task-updates", updatedTask);
        
        return updatedTask;
    }
    
    public List<RescueRequest> getPendingRequests() {
        return rescueRequestRepository.findByStatus("PENDING");
    }
    
    public List<RescueRequest> getRequestsByCitizen(User citizen) {
        return rescueRequestRepository.findByCitizen(citizen);
    }
    
    public List<Task> getTasksByResponder(User responder) {
        return taskRepository.findByAssignedResponder(responder);
    }
    
    public List<Task> getActiveTasks() {
        return taskRepository.findByStatus("ONGOING");
    }
    
    public RescueRequest getRequestById(Long id) {
        return rescueRequestRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Request not found"));
    }
    
    public Task getTaskById(Long id) {
        return taskRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Task not found"));
    }
}

