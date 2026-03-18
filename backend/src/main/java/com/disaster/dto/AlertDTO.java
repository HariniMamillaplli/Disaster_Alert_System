package com.disaster.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class AlertDTO {
    private Long id;
    private String title;
    private String message;
    private String disasterType;
    private String severity;
    private String region;
    private Double latitude;
    private Double longitude;
    private LocalDateTime createdAt;
    private LocalDateTime expiryTime;
    private Boolean active;
}
