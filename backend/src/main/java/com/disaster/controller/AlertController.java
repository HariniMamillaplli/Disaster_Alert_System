package com.disaster.controller;



import com.disaster.model.Alert;
import com.disaster.model.User;
import com.disaster.service.AlertService;
import com.disaster.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Set;

@RestController
@RequestMapping("/alerts")
@CrossOrigin(origins = "http://localhost:5500")
@RequiredArgsConstructor
public class AlertController {
    
    private final AlertService alertService;
    private final UserService userService;
    
    @GetMapping
    public ResponseEntity<List<Alert>> getAllAlerts() {
        return ResponseEntity.ok(alertService.getAllAlerts());
    }
    
    @GetMapping("/active")
    public ResponseEntity<List<Alert>> getActiveAlerts() {
        return ResponseEntity.ok(alertService.getActiveAlerts());
    }
    
    @GetMapping("/region/{region}")
    public ResponseEntity<List<Alert>> getAlertsByRegion(@PathVariable String region) {
        return ResponseEntity.ok(alertService.getAlertsByRegion(region));
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<Alert> getAlertById(@PathVariable Long id) {
        return ResponseEntity.ok(alertService.getAlertById(id));
    }
    
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Alert> createAlert(@RequestBody Alert alert) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User admin = userService.findByEmail(auth.getName());
        return ResponseEntity.ok(alertService.createAlert(alert, admin));
    }
    
    @PostMapping("/{id}/acknowledge")
    @PreAuthorize("hasRole('RESPONDER')")
    public ResponseEntity<?> acknowledgeAlert(@PathVariable Long id) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User responder = userService.findByEmail(auth.getName());
        alertService.acknowledgeAlert(id, responder);
        return ResponseEntity.ok().build();
    }
    
    @GetMapping("/{id}/acknowledgments")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Set<User>> getAcknowledgments(@PathVariable Long id) {
        return ResponseEntity.ok(alertService.getRespondersWhoAcknowledged(id));
    }
    
    @GetMapping("/{id}/acknowledgment-count")
    public ResponseEntity<Long> getAcknowledgmentCount(@PathVariable Long id) {
        return ResponseEntity.ok(alertService.getAcknowledgmentCount(id));
    }
    
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deactivateAlert(@PathVariable Long id) {
        alertService.deactivateAlert(id);
        return ResponseEntity.ok().build();
    }
}
