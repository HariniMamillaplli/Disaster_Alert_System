package com.disaster.controller;



import com.disaster.model.Disaster;
import com.disaster.service.DisasterMonitoringService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/disasters")
@CrossOrigin(origins = "http://localhost:5500")
@RequiredArgsConstructor
public class DisasterController {
    
    private final DisasterMonitoringService disasterService;
    
    @GetMapping
    public ResponseEntity<List<Disaster>> getAllDisasters() {
        return ResponseEntity.ok(disasterService.getAllDisasters());
    }
    
    @GetMapping("/active")
    public ResponseEntity<List<Disaster>> getActiveDisasters() {
        return ResponseEntity.ok(disasterService.getActiveDisasters());
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<Disaster> getDisasterById(@PathVariable Long id) {
        return ResponseEntity.ok(disasterService.getDisasterById(id));
    }
    
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Disaster> createDisaster(@RequestBody Disaster disaster) {
        // For manual creation, we need to set it up properly
        disaster.setStatus("ACTIVE");
        disaster.setSource("MANUAL");
        Disaster savedDisaster = disasterService.updateDisaster(null, disaster);
        return ResponseEntity.ok(savedDisaster);
    }
    
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Disaster> updateDisaster(
            @PathVariable Long id,
            @RequestBody Disaster disaster) {
        return ResponseEntity.ok(disasterService.updateDisaster(id, disaster));
    }
    
    @PutMapping("/{id}/resolve")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> resolveDisaster(@PathVariable Long id) {
        disasterService.resolveDisaster(id);
        return ResponseEntity.ok().build();
    }
}

