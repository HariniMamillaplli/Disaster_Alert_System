package com.disaster.controller;



import com.disaster.dto.AnalyticsDTO;
import com.disaster.service.AnalyticsService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/analytics")
@CrossOrigin(origins = "http://localhost:5500")
@RequiredArgsConstructor
public class AnalyticsController {
    
    private final AnalyticsService analyticsService;
    
    @GetMapping("/dashboard")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AnalyticsDTO> getDashboardAnalytics() {
        return ResponseEntity.ok(analyticsService.getDashboardAnalytics());
    }
    
    @GetMapping("/responder/{responderId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> getResponderPerformance(
            @PathVariable Long responderId) {
        return ResponseEntity.ok(analyticsService.getResponderPerformance(responderId));
    }
    
    @GetMapping("/disasters/by-type")
    public ResponseEntity<Map<String, Long>> getDisastersByType() {
        return ResponseEntity.ok(analyticsService.getDisastersByType());
    }
    
    @GetMapping("/disasters/by-severity")
    public ResponseEntity<Map<String, Long>> getDisastersBySeverity() {
        return ResponseEntity.ok(analyticsService.getDisastersBySeverity());
    }
    
    @GetMapping("/alerts/by-type")
    public ResponseEntity<Map<String, Long>> getAlertsByType() {
        return ResponseEntity.ok(analyticsService.getAlertsByType());
    }
}
