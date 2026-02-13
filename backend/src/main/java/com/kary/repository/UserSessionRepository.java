package com.kary.repository;

import com.kary.model.UserSession;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserSessionRepository extends MongoRepository<UserSession, String> {
    Optional<UserSession> findBySessionToken(String sessionToken);
    void deleteBySessionToken(String sessionToken);
    void deleteByUserId(String userId);
}
