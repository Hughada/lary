package com.kary.controller;

import com.kary.model.User;
import com.kary.service.AuthService;
import com.kary.service.LoyaltyService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/loyalty")
@RequiredArgsConstructor
public class LoyaltyController {

    private final LoyaltyService loyaltyService;
    private final AuthService authService;

    @GetMapping("/me")
    public ResponseEntity<?> getMyLoyalty(HttpServletRequest request) {
        try {
            User user = authService.requireAuth(request);
            return ResponseEntity.ok(loyaltyService.getUserLoyalty(user));
        } catch (Exception e) {
            return ResponseEntity.status(401).body(Map.of("detail", e.getMessage()));
        }
    }

    @GetMapping("/tiers")
    public Map<String, Object> getTiers() {
        return loyaltyService.getTiers();
    }

    @PostMapping("/earn")
    public ResponseEntity<?> earnPoints(@RequestParam String order_id, HttpServletRequest request) {
        try {
            User user = authService.requireAuth(request);
            return ResponseEntity.ok(loyaltyService.earnPoints(order_id, user));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("detail", e.getMessage()));
        }
    }

    @PostMapping("/redeem")
    public ResponseEntity<?> redeemPoints(@RequestParam int points_to_redeem, HttpServletRequest request) {
        try {
            User user = authService.requireAuth(request);
            return ResponseEntity.ok(loyaltyService.redeemPoints(points_to_redeem, user));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("detail", e.getMessage()));
        }
    }
}
