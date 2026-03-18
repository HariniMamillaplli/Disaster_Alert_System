package com.disaster.controller;

import com.disaster.model.RescueRequest;
import com.disaster.model.Task;
import com.disaster.model.User;
import com.disaster.service.RescueService;
import com.disaster.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/rescue")
@CrossOrigin(origins = "http://localhost:5500")
@RequiredArgsConstructor
public class RescueController {
    
    private final RescueService rescueService;
    private final UserService userService;
    
    // Rescue Requests
    @PostMapping("/requests")
    @PreAuthorize("hasRole('CITIZEN')")
    public ResponseEntity<RescueRequest> createRequest(@RequestBody RescueRequest request) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User citizen = userService.findByEmail(auth.getName());
        return ResponseEntity.ok(rescueService.createRescueRequest(request, citizen));
    }
    
    @GetMapping("/requests/pending")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<RescueRequest>> getPendingRequests() {
        return ResponseEntity.ok(rescueService.getPendingRequests());
    }
    
    @GetMapping("/requests/my-requests")
    public ResponseEntity<List<RescueRequest>> getMyRequests() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = userService.findByEmail(auth.getName());
        return ResponseEntity.ok(rescueService.getRequestsByCitizen(user));
    }
    
    @PutMapping("/requests/{requestId}/assign")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<RescueRequest> assignResponder(
            @PathVariable Long requestId,
            @RequestParam Long responderId) {
        return ResponseEntity.ok(rescueService.assignResponder(requestId, responderId));
    }
    
    // Tasks
    @PostMapping("/tasks")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Task> createTask(@RequestBody Task task) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User admin = userService.findByEmail(auth.getName());
        return ResponseEntity.ok(rescueService.createTask(task, admin));
    }
    
    @GetMapping("/tasks/my-tasks")
    @PreAuthorize("hasRole('RESPONDER')")
    public ResponseEntity<List<Task>> getMyTasks() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User responder = userService.findByEmail(auth.getName());
        return ResponseEntity.ok(rescueService.getTasksByResponder(responder));
    }
    
    @GetMapping("/tasks/active")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<Task>> getActiveTasks() {
        return ResponseEntity.ok(rescueService.getActiveTasks());
    }
    
    @PutMapping("/tasks/{taskId}/progress")
    @PreAuthorize("hasRole('RESPONDER')")
    public ResponseEntity<Task> updateTaskProgress(
            @PathVariable Long taskId,
            @RequestParam String status,
            @RequestParam(required = false) String report) {
        return ResponseEntity.ok(rescueService.updateTaskProgress(taskId, status, report));
    }
    
    @GetMapping("/tasks/{taskId}")
    public ResponseEntity<Task> getTaskById(@PathVariable Long taskId) {
        return ResponseEntity.ok(rescueService.getTaskById(taskId));
    }
}
