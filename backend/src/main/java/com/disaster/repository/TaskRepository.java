package com.disaster.repository;


import com.disaster.model.Task;
import com.disaster.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface TaskRepository extends JpaRepository<Task, Long> {
    List<Task> findByAssignedResponder(User responder);
    
    List<Task> findByStatus(String status);
    
    @Query("SELECT t FROM Task t WHERE t.assignedResponder = :responder AND t.status = 'ONGOING'")
    List<Task> findActiveTasksByResponder(@Param("responder") User responder);
    
    @Query("SELECT AVG(TIMESTAMPDIFF(MINUTE, t.assignedAt, t.completedAt)) FROM Task t WHERE t.status = 'COMPLETED'")
    Double getAverageResponseTime();
    
    @Query("SELECT t.region, COUNT(t), AVG(TIMESTAMPDIFF(MINUTE, t.assignedAt, t.completedAt)) " +
           "FROM Task t WHERE t.status = 'COMPLETED' GROUP BY t.region")
    List<Object[]> getRegionalStats();
}

