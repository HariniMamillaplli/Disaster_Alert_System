package com.disaster.repository;

import com.disaster.model.Alert;
import com.disaster.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface AlertRepository extends JpaRepository<Alert, Long> {
    List<Alert> findByActiveTrue();
    
    List<Alert> findByRegionAndActiveTrue(String region);
    
    @Query("SELECT a FROM Alert a WHERE a.createdAt >= :since AND a.active = true")
    List<Alert> findRecentAlerts(@Param("since") LocalDateTime since);
    
    @Query("SELECT a FROM Alert a WHERE :responder MEMBER OF a.acknowledgedBy")
    List<Alert> findAlertsAcknowledgedBy(@Param("responder") User responder);
    
    @Query("SELECT a.disasterType, COUNT(a) FROM Alert a GROUP BY a.disasterType")
    List<Object[]> countByDisasterType();
}

