package com.tracking.assigned_project.controller;

import org.springframework.http.ResponseEntity;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.HashMap;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.tracking.assigned_project.model.Session;
import com.tracking.assigned_project.model.User;
import com.tracking.assigned_project.repository.SessionRepository;
import com.tracking.assigned_project.service.UserService;

@CrossOrigin(
    origins = "http://localhost:4200",
    allowedHeaders = "*",
    methods = {RequestMethod.GET, RequestMethod.POST, RequestMethod.PUT,
               RequestMethod.DELETE, RequestMethod.OPTIONS},
    maxAge = 3600
)
@RestController
@RequestMapping("/users")
public class UserController {

    @Autowired private UserService userService;
    @Autowired private SessionRepository sessionRepository;

    @GetMapping("/delivery-persons")
    public List<User> getDeliveryPersons() {
        return userService.getUsersByRole("DELIVERY_PERSON");
    }

    @PostMapping("/add")
    public ResponseEntity<?> addUser(@RequestBody User user, @RequestParam String adminEmail) {
        Optional<User> admin = userService.getUserByEmail(adminEmail);
        if (admin.isPresent() && admin.get().getRole().equals("ADMIN")) {
            return ResponseEntity.ok(userService.saveUser(user));
        }
        return ResponseEntity.status(403).body("Only ADMIN can add users");
    }

    @DeleteMapping("/delete/{userId}")
    public ResponseEntity<String> deleteUserById(@PathVariable Long userId, @RequestParam String adminEmail) {
        return ResponseEntity.ok(userService.deleteUserById(userId, adminEmail));
    }

    @GetMapping("/all")
    public List<User> getAllUsers() {
        return userService.getAllUsers();
    }

    @PutMapping("/update-role/{userId}")
    public ResponseEntity<String> updateUserRole(
            @PathVariable Long userId,
            @RequestParam String role,
            @RequestParam String adminEmail) {

        Optional<User> admin = userService.getUserByEmail(adminEmail);
        if (admin.isEmpty() || !admin.get().getRole().equals("ADMIN")) {
            return ResponseEntity.status(403).body("Only ADMIN can update role");
        }

        Optional<User> userOpt = userService.getUserById(userId);
        if (userOpt.isEmpty()) {
            return ResponseEntity.status(404).body("User not found");
        }

        User user = userOpt.get();
        user.setRole(role);
        userService.saveUpdatedUser(user);
        return ResponseEntity.ok("Role updated successfully");
    }

    @PutMapping("/update/{userId}")
    public ResponseEntity<String> updateUser(
            @PathVariable Long userId,
            @RequestBody User updatedData,
            @RequestParam String adminEmail) {

        Optional<User> admin = userService.getUserByEmail(adminEmail);
        if (admin.isEmpty() || !admin.get().getRole().equals("ADMIN")) {
            return ResponseEntity.status(403).body("Only ADMIN can update users");
        }

        Optional<User> userOpt = userService.getUserById(userId);
        if (userOpt.isEmpty()) {
            return ResponseEntity.status(404).body("User not found");
        }

        User user = userOpt.get();
        if (updatedData.getName()     != null && !updatedData.getName().isBlank())     user.setName(updatedData.getName());
        if (updatedData.getEmail()    != null && !updatedData.getEmail().isBlank())    user.setEmail(updatedData.getEmail());
        if (updatedData.getRole()     != null && !updatedData.getRole().isBlank())     user.setRole(updatedData.getRole());
        if (updatedData.getPassword() != null && !updatedData.getPassword().isBlank()) {
            String encoded = java.util.Base64.getEncoder()
                .encodeToString(updatedData.getPassword().getBytes());
            user.setPassword(encoded);
        }

        userService.saveUpdatedUser(user);
        return ResponseEntity.ok("User updated successfully");
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody User user) {
        Optional<User> loggedUser = userService.login(user.getEmail(), user.getPassword());
        if (loggedUser.isPresent()) {
            Optional<Session> existingSession = sessionRepository.findByUserIdAndIsActiveTrue(loggedUser.get().getId());
            if (existingSession.isPresent()) {
                Session old = existingSession.get();
                old.setActive(false);
                old.setLogoutTime(LocalDateTime.now());
                sessionRepository.save(old);
            }

            Session session = new Session();
            session.setUserId(loggedUser.get().getId());
            session.setEmail(loggedUser.get().getEmail());
            session.setRole(loggedUser.get().getRole());
            session.setLoginTime(LocalDateTime.now());
            session.setActive(true);
            Session savedSession = sessionRepository.save(session);

            Map<String, Object> response = new HashMap<>();
            response.put("user", loggedUser.get());
            response.put("sessionId", savedSession.getId());
            return ResponseEntity.ok(response);
        }
        return ResponseEntity.status(401).body("Invalid email or password");
    }

    @PostMapping("/logout/{sessionId}")
    public ResponseEntity<String> logout(@PathVariable Long sessionId) {
        Optional<Session> sessionOpt = sessionRepository.findById(sessionId);
        if (sessionOpt.isPresent()) {
            Session session = sessionOpt.get();
            session.setLogoutTime(LocalDateTime.now());
            session.setActive(false);
            sessionRepository.save(session);
            return ResponseEntity.ok("Logout successful");
        }
        return ResponseEntity.status(404).body("Session not found");
    }

    @GetMapping("/session/check/{sessionId}")
    public ResponseEntity<?> checkSession(@PathVariable Long sessionId) {
        Optional<Session> sessionOpt = sessionRepository.findById(sessionId);
        if (sessionOpt.isPresent() && sessionOpt.get().isActive()) {
            return ResponseEntity.ok(Map.of("active", true, "role", sessionOpt.get().getRole()));
        }
        return ResponseEntity.status(401).body(Map.of("active", false));
    }

    @GetMapping("/sessions")
    public List<Session> getAllSessions() {
        return sessionRepository.findAllByOrderByLoginTimeDesc();
    }
}