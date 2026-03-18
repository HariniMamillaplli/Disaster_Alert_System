package com.disaster.controller;



import com.disaster.dto.LoginRequest;
import com.disaster.dto.LoginResponse;
import com.disaster.dto.RegisterRequest;
import com.disaster.model.User;
import com.disaster.service.JwtService;
import com.disaster.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;


@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = {"http://localhost:5500", "http://127.0.0.1:5500", "http://localhost:3000"})
@RequiredArgsConstructor
public class AuthController {
    
    @GetMapping("/test")
    public String test() {
        return "Auth endpoint is working!";
    }
    
    private final AuthenticationManager authenticationManager;
    private final UserService userService;
    private final JwtService jwtService;
    
    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest request) {
        try {
            User user = new User();
            user.setEmail(request.getEmail());
            user.setPassword(request.getPassword());
            user.setFullName(request.getFullName());
            user.setPhoneNumber(request.getPhoneNumber());
            user.setRegion(request.getRegion());
            user.setAddress(request.getAddress());
            user.setRole(request.getRole());
            
            User registeredUser = userService.registerUser(user);
            
            String jwtToken = jwtService.generateToken(
                org.springframework.security.core.userdetails.User.builder()
                    .username(registeredUser.getEmail())
                    .password(registeredUser.getPassword())
                    .roles(registeredUser.getRole().name())
                    .build()
            );
            
            return ResponseEntity.ok(new LoginResponse(
                jwtToken,
                registeredUser.getEmail(),
                registeredUser.getRole().name(),
                registeredUser.getFullName()
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
    
    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest request) {
        try {
            Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                    request.getEmail(),
                    request.getPassword()
                )
            );
            
            UserDetails userDetails = (UserDetails) authentication.getPrincipal();
            User user = userService.findByEmail(userDetails.getUsername());
            
            String jwtToken = jwtService.generateToken(userDetails);
            
            return ResponseEntity.ok(new LoginResponse(
                jwtToken,
                user.getEmail(),
                user.getRole().name(),
                user.getFullName()
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Invalid email or password");
        }
    }
}
