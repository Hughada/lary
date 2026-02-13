package com.kary.controller;

import com.kary.entity.User;
import com.kary.repository.*;
import com.kary.service.AuthService;
import com.kary.service.ProductService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AuthService authService;
    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final RetoucheRequestRepository retoucheRepository;
    private final ContactMessageRepository contactRepository;
    private final ProductService productService;

    @GetMapping("/stats")
    public ResponseEntity<?> getStats(HttpServletRequest request) {
        try {
            authService.requireAdmin(request);

            Map<String, Object> stats = new HashMap<>();
            
            // Products stats
            long totalProducts = productRepository.count();
            long lowStockProducts = productService.getLowStockProducts(5).size();
            
            // Orders stats
            long totalOrders = orderRepository.count();
            long pendingOrders = orderRepository.findByStatus("en_attente").size();
            
            // Users stats
            long totalUsers = userRepository.count();
            
            // Retouche requests
            long totalRetouche = retoucheRepository.count();
            long newRetouche = retoucheRepository.findByStatus("nouveau").size();
            
            // Contact messages
            long unreadMessages = contactRepository.findByIsRead(false).size();

            // Calculate revenue (sum of all completed orders)
            double totalRevenue = orderRepository.findByPaymentStatus("payé").stream()
                    .mapToDouble(o -> o.getTotal())
                    .sum();

            stats.put("products", Map.of(
                "total", totalProducts,
                "low_stock", lowStockProducts
            ));
            stats.put("orders", Map.of(
                "total", totalOrders,
                "pending", pendingOrders
            ));
            stats.put("users", Map.of(
                "total", totalUsers
            ));
            stats.put("retouche", Map.of(
                "total", totalRetouche,
                "new", newRetouche
            ));
            stats.put("messages", Map.of(
                "unread", unreadMessages
            ));
            stats.put("revenue", Map.of(
                "total", totalRevenue
            ));

            return ResponseEntity.ok(stats);
        } catch (Exception e) {
            return ResponseEntity.status(403).body(Map.of("detail", e.getMessage()));
        }
    }

    @GetMapping("/users")
    public ResponseEntity<?> getAllUsers(HttpServletRequest request) {
        try {
            authService.requireAdmin(request);
            
            var users = userRepository.findAll().stream()
                    .map(u -> Map.of(
                        "user_id", u.getUserId(),
                        "email", u.getEmail(),
                        "name", u.getName() != null ? u.getName() : "",
                        "role", u.getRole(),
                        "created_at", u.getCreatedAt().toString()
                    ))
                    .toList();
            
            return ResponseEntity.ok(users);
        } catch (Exception e) {
            return ResponseEntity.status(403).body(Map.of("detail", e.getMessage()));
        }
    }

    @PutMapping("/users/{userId}/role")
    public ResponseEntity<?> updateUserRole(
            @PathVariable String userId,
            @RequestParam String role,
            HttpServletRequest request) {
        try {
            authService.requireAdmin(request);
            
            return userRepository.findByUserId(userId)
                    .map(user -> {
                        user.setRole(role);
                        User saved = userRepository.save(user);
                        return ResponseEntity.ok(Map.of(
                            "user_id", saved.getUserId(),
                            "role", saved.getRole(),
                            "message", "Rôle mis à jour"
                        ));
                    })
                    .orElse(ResponseEntity.notFound().build());
        } catch (Exception e) {
            return ResponseEntity.status(403).body(Map.of("detail", e.getMessage()));
        }
    }
}
