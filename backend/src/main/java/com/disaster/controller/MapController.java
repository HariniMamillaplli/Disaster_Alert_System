package com.disaster.controller;


import com.disaster.model.Disaster;
import com.disaster.model.Task;
import com.disaster.model.User;
import com.disaster.service.DisasterMonitoringService;
import com.disaster.service.RescueService;
import com.disaster.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/map")
@CrossOrigin(origins = "http://localhost:5500")
@RequiredArgsConstructor
public class MapController {
    
    private final DisasterMonitoringService disasterService;
    private final RescueService rescueService;
    private final UserService userService;
    
    @Value("${google.maps.api.key}")
    private String googleMapsApiKey;
    
    @GetMapping("/key")
    public ResponseEntity<Map<String, String>> getMapApiKey() {
        Map<String, String> response = new HashMap<>();
        response.put("apiKey", googleMapsApiKey);
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/data")
    public ResponseEntity<Map<String, Object>> getMapData() {
        Map<String, Object> data = new HashMap<>();
        
        // Get active disasters
        List<Disaster> activeDisasters = disasterService.getActiveDisasters();
        data.put("disasters", activeDisasters);
        
        // Get active rescue tasks
        List<Task> activeTasks = rescueService.getActiveTasks();
        data.put("activeTasks", activeTasks);
        
        // Get active responders
        List<User> activeResponders = userService.getActiveResponders();
        data.put("responders", activeResponders);
        
        return ResponseEntity.ok(data);
    }
    
    @GetMapping("/disasters/nearby")
    public ResponseEntity<List<Disaster>> getNearbyDisasters(
            @RequestParam Double lat,
            @RequestParam Double lng,
            @RequestParam(defaultValue = "100000") Double radius) {
        // Implementation for finding nearby disasters
        return ResponseEntity.ok(disasterService.getActiveDisasters());
    }
}
