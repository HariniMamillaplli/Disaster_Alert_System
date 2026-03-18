package com.disaster.service;


import com.disaster.model.Alert;
import com.disaster.model.Disaster;
import com.disaster.model.User;
import com.disaster.model.Role;
import com.disaster.repository.AlertRepository;
import com.disaster.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
@Slf4j
public class AlertService {
    
    private final AlertRepository alertRepository;
    private final UserRepository userRepository;
    private final EmailService emailService;
    private final SimpMessagingTemplate messagingTemplate;
    
    @Transactional
    public Alert createAlert(Alert alert, User createdBy) {
        alert.setCreatedBy(createdBy);
        alert.setCreatedAt(LocalDateTime.now());
        alert.setActive(true);
        
        Alert savedAlert = alertRepository.save(alert);
        
        // Broadcast alert to all users in the region
        broadcastAlert(savedAlert);
        
        // Send emails to citizens in the affected region
        sendAlertEmails(savedAlert);
        
        log.info("Alert created: {}", savedAlert.getTitle());
        return savedAlert;
    }
    
    @Transactional
    public Alert createAlertFromDisaster(Disaster disaster) {
        Alert alert = new Alert();
        alert.setTitle(disaster.getType() + " Alert: " + disaster.getName());
        alert.setMessage(disaster.getDescription());
        alert.setDisasterType(disaster.getType());
        alert.setSeverity(disaster.getSeverity());
        alert.setRegion(disaster.getRegion());
        alert.setLatitude(disaster.getLatitude());
        alert.setLongitude(disaster.getLongitude());
        alert.setCreatedAt(LocalDateTime.now());
        alert.setExpiryTime(LocalDateTime.now().plusHours(24));
        alert.setActive(true);
        
        Alert savedAlert = alertRepository.save(alert);
        
        // Broadcast the alert
        broadcastAlert(savedAlert);
        
        return savedAlert;
    }
    
    private void broadcastAlert(Alert alert) {
        // Send via WebSocket
        messagingTemplate.convertAndSend("/topic/alerts", alert);
        
        // Send to specific region topic
        messagingTemplate.convertAndSend("/topic/alerts/" + alert.getRegion(), alert);
    }
    
    private void sendAlertEmails(Alert alert) {
        // Get all citizens in the affected region
        List<User> citizens = userRepository.findByRoleAndRegion(Role.CITIZEN, alert.getRegion());
        
        String subject = "URGENT: " + alert.getTitle();
        String content = buildAlertEmailContent(alert);
        
        for (User citizen : citizens) {
            try {
                emailService.sendEmail(citizen.getEmail(), subject, content);
            } catch (Exception e) {
                log.error("Failed to send email to {}: {}", citizen.getEmail(), e.getMessage());
            }
        }
    }
    
    private String buildAlertEmailContent(Alert alert) {
        StringBuilder content = new StringBuilder();
        content.append("<h1>").append(alert.getTitle()).append("</h1>");
        content.append("<p><strong>Type:</strong> ").append(alert.getDisasterType()).append("</p>");
        content.append("<p><strong>Severity:</strong> ").append(alert.getSeverity()).append("</p>");
        content.append("<p><strong>Region:</strong> ").append(alert.getRegion()).append("</p>");
        content.append("<p><strong>Message:</strong> ").append(alert.getMessage()).append("</p>");
        content.append("<p><strong>Issued:</strong> ").append(alert.getCreatedAt()).append("</p>");
        content.append("<hr>");
        content.append("<p>Please stay safe and follow emergency procedures.</p>");
        return content.toString();
    }
    
    public List<Alert> getAllAlerts() {
        return alertRepository.findAll();
    }
    
    public List<Alert> getActiveAlerts() {
        return alertRepository.findByActiveTrue();
    }
    
    public List<Alert> getAlertsByRegion(String region) {
        return alertRepository.findByRegionAndActiveTrue(region);
    }
    
    public Alert getAlertById(Long id) {
        return alertRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Alert not found"));
    }
    
    @Transactional
    public void acknowledgeAlert(Long alertId, User responder) {
        Alert alert = getAlertById(alertId);
        alert.getAcknowledgedBy().add(responder);
        alertRepository.save(alert);
        
        log.info("Responder {} acknowledged alert {}", responder.getEmail(), alertId);
    }
    
    public boolean isAcknowledgedByResponder(Long alertId, User responder) {
        Alert alert = getAlertById(alertId);
        return alert.getAcknowledgedBy().contains(responder);
    }
    
    public Set<User> getRespondersWhoAcknowledged(Long alertId) {
        Alert alert = getAlertById(alertId);
        return alert.getAcknowledgedBy();
    }
    
    @Transactional
    public void deactivateAlert(Long id) {
        Alert alert = getAlertById(id);
        alert.setActive(false);
        alertRepository.save(alert);
    }
    
    public long getAcknowledgmentCount(Long alertId) {
        Alert alert = getAlertById(alertId);
        return alert.getAcknowledgedBy().size();
    }
}

