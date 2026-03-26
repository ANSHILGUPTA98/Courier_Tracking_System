package com.tracking.assigned_project.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.tracking.assigned_project.model.Session;

public interface SessionRepository extends JpaRepository<Session, Long> {

    Optional<Session> findByUserIdAndIsActiveTrue(Long userId);

    List<Session> findAllByOrderByLoginTimeDesc();
}
