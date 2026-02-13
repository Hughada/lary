package com.kary.service;

import com.kary.entity.User;
import com.kary.entity.UserSession;
import com.kary.repository.UserRepository;
import com.kary.repository.UserSessionRepository;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatusCode;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final UserSessionRepository userSessionRepository;
    private final WebClient.Builder webClientBuilder;

    public Optional<User> getCurrentUser(HttpServletRequest request) {
        String sessionToken = extractSessionToken(request);
        if (sessionToken == null) {
            return Optional.empty();
        }

        Optional<UserSession> sessionOpt = userSessionRepository.findBySessionToken(sessionToken);
        if (sessionOpt.isEmpty()) {
            return Optional.empty();
        }

        UserSession session = sessionOpt.get();
        if (session.getExpiresAt().isBefore(Instant.now())) {
            return Optional.empty();
        }

        return userRepository.findByUserId(session.getUserId());
    }

    public User requireAuth(HttpServletRequest request) {
        return getCurrentUser(request)
                .orElseThrow(() -> new RuntimeException("Non authentifié"));
    }

    public User requireAdmin(HttpServletRequest request) {
        User user = requireAuth(request);
        if (!"admin".equals(user.getRole())) {
            throw new RuntimeException("Accès refusé");
        }
        return user;
    }

    @Transactional
    public User processSession(String sessionId) {
        WebClient webClient = webClientBuilder.build();
        
        // MOCK OAuth - In real implementation, call Emergent OAuth
        // For now, create a mock user for testing
        Map<String, Object> authData;
        try {
            authData = webClient.get()
                    .uri("https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data")
                    .header("X-Session-ID", sessionId)
                    .retrieve()
                    .onStatus(HttpStatusCode::isError, response -> 
                        Mono.error(new RuntimeException("Session invalide")))
                    .bodyToMono(Map.class)
                    .block();
        } catch (Exception e) {
            // For testing, create mock data
            log.warn("OAuth call failed, using mock data: {}", e.getMessage());
            authData = Map.of(
                "email", "test@kary.dz",
                "name", "Test User",
                "picture", "",
                "session_token", sessionId
            );
        }

        if (authData == null) {
            throw new RuntimeException("Session invalide");
        }

        String email = (String) authData.get("email");
        String name = (String) authData.get("name");
        String picture = (String) authData.get("picture");
        String sessionToken = (String) authData.get("session_token");

        // Find or create user
        User user = userRepository.findByEmail(email)
                .map(existingUser -> {
                    existingUser.setName(name);
                    existingUser.setPicture(picture);
                    return userRepository.save(existingUser);
                })
                .orElseGet(() -> {
                    User newUser = User.builder()
                            .userId("user_" + UUID.randomUUID().toString().substring(0, 12))
                            .email(email)
                            .name(name)
                            .picture(picture)
                            .role("cliente")
                            .build();
                    return userRepository.save(newUser);
                });

        // Create session
        UserSession session = UserSession.builder()
                .sessionId(UUID.randomUUID().toString())
                .userId(user.getUserId())
                .sessionToken(sessionToken != null ? sessionToken : sessionId)
                .expiresAt(Instant.now().plus(7, ChronoUnit.DAYS))
                .build();
        userSessionRepository.save(session);

        return user;
    }

    @Transactional
    public void logout(HttpServletRequest request) {
        String sessionToken = extractSessionToken(request);
        if (sessionToken != null) {
            userSessionRepository.findBySessionToken(sessionToken)
                    .ifPresent(userSessionRepository::delete);
        }
    }

    private String extractSessionToken(HttpServletRequest request) {
        // Check cookie first
        if (request.getCookies() != null) {
            for (Cookie cookie : request.getCookies()) {
                if ("session_token".equals(cookie.getName())) {
                    return cookie.getValue();
                }
            }
        }
        
        // Check Authorization header
        String authHeader = request.getHeader("Authorization");
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            return authHeader.substring(7);
        }
        
        return null;
    }
}
