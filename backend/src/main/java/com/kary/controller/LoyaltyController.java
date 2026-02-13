package com.kary.controller;

import com.kary.dto.LoyaltyDTO;
import com.kary.entity.User;
import com.kary.service.AuthService;
import com.kary.service.LoyaltyService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/loyalty")
@RequiredArgsConstructor
public class LoyaltyController {

    private final LoyaltyService loyaltyService;
    private final AuthService authService;

    @GetMapping("/me")
    public ResponseEntity<?> getMyLoyalty(HttpServletRequest request) {
        try {
            User user = authService.requireAuth(request);
            LoyaltyDTO loyalty = loyaltyService.getLoyaltyByUser(user.getUserId());
            return ResponseEntity.ok(toMap(loyalty));
        } catch (Exception e) {
            return ResponseEntity.status(401).body(Map.of("detail", e.getMessage()));
        }
    }

    @GetMapping("/tiers")
    public List<Map<String, Object>> getTiers() {
        return loyaltyService.getTiers();
    }

    @PostMapping("/earn")
    public ResponseEntity<?> earnPoints(
            @RequestParam(name = "order_id") String orderId,
            HttpServletRequest request) {
        try {
            User user = authService.requireAuth(request);
            LoyaltyDTO loyalty = loyaltyService.earnPoints(user.getUserId(), orderId);
            return ResponseEntity.ok(toMap(loyalty));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("detail", e.getMessage()));
        }
    }

    @PostMapping("/redeem")
    public ResponseEntity<?> redeemPoints(
            @RequestParam(name = "points_to_redeem") int pointsToRedeem,
            HttpServletRequest request) {
        try {
            User user = authService.requireAuth(request);
            Map<String, Object> result = loyaltyService.redeemPoints(user.getUserId(), pointsToRedeem);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("detail", e.getMessage()));
        }
    }

    private Map<String, Object> toMap(LoyaltyDTO dto) {
        Map<String, Object> map = new HashMap<>();
        map.put("user_id", dto.getUserId());
        map.put("points", dto.getPoints());
        map.put("total_spent", dto.getTotalSpent());
        map.put("tier", dto.getTier());
        map.put("multiplier", dto.getMultiplier());
        map.put("benefits", dto.getBenefits());
        map.put("next_tier_at", dto.getNextTierAt());
        map.put("created_at", dto.getCreatedAt());
        map.put("updated_at", dto.getUpdatedAt());
        return map;
    }
}
