package com.disaster.repository;

import com.disaster.model.User;
import com.disaster.model.Role;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    
    boolean existsByEmail(String email);
    
    List<User> findByRole(Role role);
    
    @Query("SELECT u FROM User u WHERE u.role = :role AND u.region = :region")
    List<User> findByRoleAndRegion(@Param("role") Role role, @Param("region") String region);
    
    @Query("SELECT u FROM User u WHERE u.active = true AND u.role = 'RESPONDER'")
    List<User> findActiveResponders();
    
    @Query(value = "SELECT * FROM users u WHERE u.role = 'RESPONDER' AND " +
           "ST_Distance_Sphere(point(u.longitude, u.latitude), point(:lng, :lat)) <= :radius",
           nativeQuery = true)
    List<User> findNearbyResponders(@Param("lat") Double latitude, 
                                   @Param("lng") Double longitude, 
                                   @Param("radius") Double radius);
}
