package com.disaster.repository;

import com.disaster.model.Disaster;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface DisasterRepository extends JpaRepository<Disaster, Long> {
    List<Disaster> findByStatus(String status);
    
    List<Disaster> findByTypeAndStatus(String type, String status);
    
    @Query("SELECT d FROM Disaster d WHERE d.region = :region AND d.status = 'ACTIVE'")
    List<Disaster> findActiveByRegion(@Param("region") String region);
    
    @Query("SELECT d FROM Disaster d WHERE d.startTime BETWEEN :start AND :end")
    List<Disaster> findByDateRange(@Param("start") LocalDateTime start, 
                                   @Param("end") LocalDateTime end);
    
    @Query("SELECT d.type, COUNT(d) FROM Disaster d GROUP BY d.type")
    List<Object[]> countByType();
    
    @Query("SELECT d.severity, COUNT(d) FROM Disaster d GROUP BY d.severity")
    List<Object[]> countBySeverity();
}

