package com.disaster.model;



import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "rescue_requests")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class RescueRequest {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne
    @JoinColumn(name = "citizen_id", nullable = false)
    private User citizen;
    
    @Column(nullable = false)
    private String title;
    
    @Column(length = 2000)
    private String description;
    
    @Column(nullable = false)
    private String location;
    
    private Double latitude;
    private Double longitude;
    
    @Column(nullable = false)
    private String status; // PENDING, ASSIGNED, IN_PROGRESS, COMPLETED, CANCELLED
    
    @Column(nullable = false)
    private String priority; // LOW, MEDIUM, HIGH, CRITICAL
    
    @ManyToOne
    @JoinColumn(name = "assigned_responder_id")
    private User assignedResponder;
    
    @ManyToOne
    @JoinColumn(name = "alert_id")
    private Alert alert;
    
    private LocalDateTime createdAt;
    private LocalDateTime assignedAt;
    private LocalDateTime completedAt;
    
    private String imageUrl;
    
    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
