

package com.disaster.service;

import com.disaster.model.User;
import com.disaster.model.Role;
import com.disaster.repository.UserRepository;
import org.springframework.context.annotation.Lazy;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
public class UserService implements UserDetailsService {
    
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    
    // Use constructor with @Lazy
    public UserService(
            UserRepository userRepository,
            @Lazy PasswordEncoder passwordEncoder) {  // Add @Lazy here
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }
    
    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found with email: " + email));
        
        return org.springframework.security.core.userdetails.User.builder()
                .username(user.getEmail())
                .password(user.getPassword())
                .roles(user.getRole().name())
                .build();
    }
    
    @Transactional
    public User registerUser(User user) {
        if (userRepository.existsByEmail(user.getEmail())) {
            throw new RuntimeException("Email already exists");
        }
        
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        user.setActive(true);
        
        return userRepository.save(user);
    }
    
    // Rest of your methods remain the same...
    public User findByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }
    
    public User findById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }
    
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }
    
    public List<User> getResponders() {
        return userRepository.findByRole(Role.RESPONDER);
    }
    
    public List<User> getActiveResponders() {
        return userRepository.findActiveResponders();
    }
    
    @Transactional
    public User updateUser(Long id, User userDetails) {
        User user = findById(id);
        
        user.setFullName(userDetails.getFullName());
        user.setPhoneNumber(userDetails.getPhoneNumber());
        user.setRegion(userDetails.getRegion());
        user.setAddress(userDetails.getAddress());
        user.setLatitude(userDetails.getLatitude());
        user.setLongitude(userDetails.getLongitude());
        
        return userRepository.save(user);
    }
    
    @Transactional
    public void deactivateUser(Long id) {
        User user = findById(id);
        user.setActive(false);
        userRepository.save(user);
    }
    
    @Transactional
    public void activateUser(Long id) {
        User user = findById(id);
        user.setActive(true);
        userRepository.save(user);
    }
    
    public List<User> findNearbyResponders(Double latitude, Double longitude, Double radius) {
        return userRepository.findNearbyResponders(latitude, longitude, radius);
    }
}