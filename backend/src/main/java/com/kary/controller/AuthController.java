package com.kary.controller;

import com.kary.entity.User;
import com.kary.service.AuthService;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @Value("${oauth.google.client-id:MOCK_GOOGLE_CLIENT_ID}")
    private String googleClientId;

    @GetMapping("/login")
    public Map<String, Object> getLoginUrl(@RequestParam(defaultValue = "/") String redirect) {
        // MOCK OAuth URL - In production, use real Emergent OAuth
        String authUrl = "https://demobackend.emergentagent.com/auth/v1/env/oauth/google/authorize?redirect_url=" + redirect;
        return Map.of(
            "auth_url", authUrl,
            "mock", true,
            "message", "OAuth est en mode MOCK. Utilisez /api/auth/mock-login pour tester."
        );
    }

    @PostMapping("/mock-login")
    public ResponseEntity<?> mockLogin(@RequestBody Map<String, String> body, HttpServletResponse response) {
        // Mock login for testing - creates a test user session
        String email = body.getOrDefault("email", "test@kary.dz");
        String name = body.getOrDefault("name", "Test User");
        
        try {
            User user = authService.processSession("mock_session_" + System.currentTimeMillis());
            
            Cookie cookie = new Cookie("session_token", "mock_session_" + System.currentTimeMillis());
            cookie.setHttpOnly(true);
            cookie.setPath("/");
            cookie.setMaxAge(7 * 24 * 60 * 60); // 7 days
            response.addCookie(cookie);

            Map<String, Object> result = new HashMap<>();
            result.put("user_id", user.getUserId());
            result.put("email", user.getEmail());
            result.put("name", user.getName());
            result.put("role", user.getRole());
            result.put("mock", true);
            
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("detail", e.getMessage()));
        }
    }

    @GetMapping("/callback")
    public ResponseEntity<?> callback(@RequestParam(name = "session_id") String sessionId, HttpServletResponse response) {
        try {
            User user = authService.processSession(sessionId);
            
            Cookie cookie = new Cookie("session_token", sessionId);
            cookie.setHttpOnly(true);
            cookie.setPath("/");
            cookie.setMaxAge(7 * 24 * 60 * 60); // 7 days
            response.addCookie(cookie);

            Map<String, Object> result = new HashMap<>();
            result.put("user_id", user.getUserId());
            result.put("email", user.getEmail());
            result.put("name", user.getName());
            result.put("picture", user.getPicture());
            result.put("role", user.getRole());
            
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("detail", e.getMessage()));
        }
    }

    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser(HttpServletRequest request) {
        return authService.getCurrentUser(request)
                .map(user -> {
                    Map<String, Object> result = new HashMap<>();
                    result.put("user_id", user.getUserId());
                    result.put("email", user.getEmail());
                    result.put("name", user.getName());
                    result.put("picture", user.getPicture());
                    result.put("phone", user.getPhone());
                    result.put("role", user.getRole());
                    return ResponseEntity.ok(result);
                })
                .orElse(ResponseEntity.status(401).body(Map.of("detail", "Non authentifié")));
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout(HttpServletRequest request, HttpServletResponse response) {
        authService.logout(request);
        
        Cookie cookie = new Cookie("session_token", "");
        cookie.setHttpOnly(true);
        cookie.setPath("/");
        cookie.setMaxAge(0);
        response.addCookie(cookie);
        
        return ResponseEntity.ok(Map.of("message", "Déconnecté avec succès"));
    }
}
