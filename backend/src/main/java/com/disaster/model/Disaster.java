package com.disaster.model;


import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "disasters")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Disaster {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false)
    private String name;
    
    @Column(nullable = false)
    private String type; // FLOOD, EARTHQUAKE, CYCLONE, FIRE, STORM
    
    @Column(nullable = false)
    private String severity; // LOW, MEDIUM, HIGH, CRITICAL
    
    @Column(nullable = false)
    private String region;
    
    private Double latitude;
    private Double longitude;
    
    @Column(length = 1000)
    private String description;
    
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    
    @Column(nullable = false)
    private String status; // ACTIVE, MONITORING, RESOLVED
    
    private String source; // API source (OPENWEATHER, NDMA, etc.)
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
    
