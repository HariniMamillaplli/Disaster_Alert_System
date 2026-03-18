package com.disaster.model;


import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "tasks")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Task {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false)
    private String title;
    
    @Column(length = 2000)
    private String description;
    
    @ManyToOne
    @JoinColumn(name = "assigned_responder_id", nullable = false)
    private User assignedResponder;
    
    @ManyToOne
    @JoinColumn(name = "disaster_id")
    private Disaster disaster;
    
    @ManyToOne
    @JoinColumn(name = "rescue_request_id")
    private RescueRequest rescueRequest;
    
    @Column(nullable = false)
    private String status; // PENDING, ONGOING, COMPLETED, CANCELLED
    
    @Column(nullable = false)
    private String priority; // LOW, MEDIUM, HIGH, CRITICAL
    
    @Column(nullable = false)
    private String region;
    
    private Double latitude;
    private Double longitude;
    
    private LocalDateTime assignedAt;
    private LocalDateTime startedAt;
    private LocalDateTime completedAt;
    
    @Column(length = 1000)
    private String progressReport;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
