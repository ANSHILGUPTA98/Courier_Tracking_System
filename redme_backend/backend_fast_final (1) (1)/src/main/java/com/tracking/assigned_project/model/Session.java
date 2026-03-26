package com.tracking.assigned_project.model;

import java.time.LocalDateTime;
import jakarta.persistence.*;
import lombok.Data;

@Data
@Entity
@Table(name = "session", indexes = {
    @Index(name = "idx_session_user",   columnList = "userId"),
    @Index(name = "idx_session_active", columnList = "isActive")
})
public class Session {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private Long userId;
    @Column(nullable = false) private String email;
    private String role;
    private LocalDateTime loginTime;
    private LocalDateTime logoutTime;
    private boolean isActive;
}
