package com.kary.controller;

import com.kary.model.User;
import com.kary.service.AuthService;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/session")
    public ResponseEntity<?> createSession(@RequestBody Map<String, String> body, HttpServletResponse response) {
        String sessionId = body.get("session_id");
        if (sessionId == null || sessionId.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("detail", "session_id requis"));
        }

        try {
            User user = authService.processSession(sessionId);
            
            // Set cookie
            Cookie cookie = new Cookie("session_token", authService.getSessionToken(user));
            cookie.setHttpOnly(true);
            cookie.setSecure(true);
            cookie.setPath("/");
            cookie.setMaxAge(7 * 24 * 60 * 60);
            response.addCookie(cookie);

            return ResponseEntity.ok(userToMap(user));
        } catch (Exception e) {
            return ResponseEntity.status(401).body(Map.of("detail", e.getMessage()));
        }
    }

    @GetMapping("/me")
    public ResponseEntity<?> getMe(HttpServletRequest request) {
        try {
            User user = authService.requireAuth(request);
            return ResponseEntity.ok(userToMap(user));
        } catch (Exception e) {
            return ResponseEntity.status(401).body(Map.of("detail", "Non authentifié"));
        }
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout(HttpServletRequest request, HttpServletResponse response) {
        authService.logout(request);
        
        Cookie cookie = new Cookie("session_token", "");
        cookie.setHttpOnly(true);
        cookie.setPath("/");
        cookie.setMaxAge(0);
        response.addCookie(cookie);
        
        return ResponseEntity.ok(Map.of("message", "Déconnexion réussie"));
    }

    private Map<String, Object> userToMap(User user) {
        Map<String, Object> map = new HashMap<>();
        map.put("user_id", user.getUserId());
        map.put("email", user.getEmail());
        map.put("name", user.getName());
        map.put("picture", user.getPicture());
        map.put("role", user.getRole());
        map.put("phone", user.getPhone());
        map.put("created_at", user.getCreatedAt().toString());
        return map;
    }
}
