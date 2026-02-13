package com.kary.repository;

import com.kary.entity.UserSession;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserSessionRepository extends JpaRepository<UserSession, Long> {
    Optional<UserSession> findBySessionToken(String sessionToken);
    Optional<UserSession> findByUserId(String userId);
    void deleteBySessionToken(String sessionToken);
    void deleteByUserId(String userId);
}
