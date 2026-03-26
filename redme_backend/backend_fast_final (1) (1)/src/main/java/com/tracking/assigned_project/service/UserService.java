package com.tracking.assigned_project.service;

import java.util.Base64;
import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.tracking.assigned_project.model.User;
import com.tracking.assigned_project.repository.UserRepository;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    public User saveUser(User user) {
        Optional<User> existingUser = userRepository.findByEmail(user.getEmail());

        if (existingUser.isPresent()) {
            throw new RuntimeException("User with this email already exists");
        }

        String encodedPassword = Base64.getEncoder()
                .encodeToString(user.getPassword().getBytes());
        user.setPassword(encodedPassword);

        return userRepository.save(user);
    }

    public String deleteUserById(Long userId, String adminEmail) {
        Optional<User> admin = userRepository.findByEmail(adminEmail);

        if (admin.isPresent() && admin.get().getRole().equals("ADMIN")) {
            Optional<User> user = userRepository.findById(userId);

            if (user.isPresent()) {
                userRepository.delete(user.get());	
                return "User deleted successfully";
            } else {
                return "User not found";
            }
        }

        return "Only ADMIN can delete users";
    }

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public Optional<User> getUserByEmail(String email) {
        return userRepository.findByEmail(email);
    }
    public Optional<User> getUserById(Long userId) {
        return userRepository.findById(userId);
    }

    public User saveUpdatedUser(User user) {
        return userRepository.save(user);
    }

    public Optional<User> login(String email, String password) {
        Optional<User> user = userRepository.findByEmail(email);

        if (user.isPresent()) {
            String encodedPassword = Base64.getEncoder()
                    .encodeToString(password.getBytes());

            if (encodedPassword.equals(user.get().getPassword())) {
                return user;
            }
        }

        return Optional.empty();
    }

    public List<User> getUsersByRole(String role) {
        return userRepository.findByRole(role);
    }
}
