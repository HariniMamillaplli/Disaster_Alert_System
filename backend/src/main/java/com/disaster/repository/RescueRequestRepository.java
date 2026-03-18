package com.disaster.repository;

import com.disaster.model.RescueRequest;
import com.disaster.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface RescueRequestRepository extends JpaRepository<RescueRequest, Long> {
    List<RescueRequest> findByCitizen(User citizen);
    
    List<RescueRequest> findByAssignedResponder(User responder);
    
    List<RescueRequest> findByStatus(String status);
    
    @Query("SELECT r FROM RescueRequest r WHERE r.status = 'PENDING' ORDER BY r.priority DESC, r.createdAt ASC")
    List<RescueRequest> findPendingRequestsByPriority();
    
    @Query("SELECT COUNT(r) FROM RescueRequest r WHERE r.status = 'COMPLETED' AND r.assignedResponder = :responder")
    long countCompletedByResponder(@Param("responder") User responder);
}


