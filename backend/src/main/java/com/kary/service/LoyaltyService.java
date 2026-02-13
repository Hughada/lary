package com.kary.service;

import com.kary.model.LoyaltyPoints;
import com.kary.model.LoyaltyTransaction;
import com.kary.model.Order;
import com.kary.model.User;
import com.kary.repository.LoyaltyPointsRepository;
import com.kary.repository.LoyaltyTransactionRepository;
import com.kary.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.*;

@Service
@RequiredArgsConstructor
public class LoyaltyService {

    private final LoyaltyPointsRepository loyaltyPointsRepository;
    private final LoyaltyTransactionRepository loyaltyTransactionRepository;
    private final OrderRepository orderRepository;

    public Map<String, Object> getUserLoyalty(User user) {
        LoyaltyPoints loyalty = loyaltyPointsRepository.findByUserId(user.getUserId())
                .orElseGet(() -> {
                    LoyaltyPoints newLoyalty = LoyaltyPoints.builder()
                            .loyaltyId("loy_" + UUID.randomUUID().toString().substring(0, 12))
                            .userId(user.getUserId())
                            .build();
                    return loyaltyPointsRepository.save(newLoyalty);
                });

        List<LoyaltyTransaction> transactions = loyaltyTransactionRepository
                .findByUserIdOrderByCreatedAtDesc(user.getUserId());

        Map<String, Object> result = new HashMap<>();
        result.put("loyalty_id", loyalty.getLoyaltyId());
        result.put("user_id", loyalty.getUserId());
        result.put("points", loyalty.getPoints());
        result.put("tier", loyalty.getTier());
        result.put("total_spent", loyalty.getTotalSpent());
        result.put("recent_transactions", transactions.stream().limit(10).toList());
        result.put("next_tier", getNextTierInfo(loyalty.getTier(), loyalty.getTotalSpent()));

        return result;
    }

    public Map<String, Object> earnPoints(String orderId, User user) {
        Order order = orderRepository.findByOrderId(orderId)
                .filter(o -> o.getUserId().equals(user.getUserId()))
                .orElseThrow(() -> new RuntimeException("Commande non trouvée"));

        // Check if points already earned
        if (loyaltyTransactionRepository.findByOrderIdAndType(orderId, "earn").isPresent()) {
            throw new RuntimeException("Points déjà gagnés pour cette commande");
        }

        LoyaltyPoints loyalty = loyaltyPointsRepository.findByUserId(user.getUserId())
                .orElseGet(() -> LoyaltyPoints.builder()
                        .loyaltyId("loy_" + UUID.randomUUID().toString().substring(0, 12))
                        .userId(user.getUserId())
                        .build());

        // Calculate points
        int basePoints = (int) (order.getTotal() / 100);
        double multiplier = getTierMultiplier(loyalty.getTier());
        int pointsEarned = (int) (basePoints * multiplier);

        // Update loyalty
        double newTotalSpent = loyalty.getTotalSpent() + order.getTotal();
        String newTier = calculateTier(newTotalSpent);
        int newPoints = loyalty.getPoints() + pointsEarned;

        loyalty.setPoints(newPoints);
        loyalty.setTier(newTier);
        loyalty.setTotalSpent(newTotalSpent);
        loyalty.setUpdatedAt(Instant.now());
        loyaltyPointsRepository.save(loyalty);

        // Record transaction
        LoyaltyTransaction transaction = LoyaltyTransaction.builder()
                .transactionId("ltx_" + UUID.randomUUID().toString().substring(0, 12))
                .userId(user.getUserId())
                .points(pointsEarned)
                .type("earn")
                .description("Points gagnés sur commande " + orderId)
                .orderId(orderId)
                .build();
        loyaltyTransactionRepository.save(transaction);

        Map<String, Object> result = new HashMap<>();
        result.put("points_earned", pointsEarned);
        result.put("total_points", newPoints);
        result.put("tier", newTier);
        result.put("message", "Vous avez gagné " + pointsEarned + " points!");

        return result;
    }

    public Map<String, Object> redeemPoints(int pointsToRedeem, User user) {
        LoyaltyPoints loyalty = loyaltyPointsRepository.findByUserId(user.getUserId())
                .orElseThrow(() -> new RuntimeException("Points insuffisants"));

        if (loyalty.getPoints() < pointsToRedeem) {
            throw new RuntimeException("Points insuffisants");
        }

        // 100 points = 1000 DZD discount
        double discountAmount = pointsToRedeem * 10;

        int newPoints = loyalty.getPoints() - pointsToRedeem;
        loyalty.setPoints(newPoints);
        loyalty.setUpdatedAt(Instant.now());
        loyaltyPointsRepository.save(loyalty);

        // Record transaction
        LoyaltyTransaction transaction = LoyaltyTransaction.builder()
                .transactionId("ltx_" + UUID.randomUUID().toString().substring(0, 12))
                .userId(user.getUserId())
                .points(-pointsToRedeem)
                .type("redeem")
                .description("Échange de " + pointsToRedeem + " points contre " + discountAmount + " DZD")
                .build();
        loyaltyTransactionRepository.save(transaction);

        Map<String, Object> result = new HashMap<>();
        result.put("points_redeemed", pointsToRedeem);
        result.put("discount_amount", discountAmount);
        result.put("remaining_points", newPoints);
        result.put("message", "Vous avez obtenu une réduction de " + discountAmount + " DZD!");

        return result;
    }

    public Map<String, Object> getTiers() {
        List<Map<String, Object>> tiers = List.of(
                createTierInfo("bronze", 0, 1.0, List.of("1 point par 100 DZD")),
                createTierInfo("silver", 50000, 1.5, List.of("1.5x points", "Livraison prioritaire")),
                createTierInfo("gold", 200000, 2.0, List.of("2x points", "Accès ventes privées", "Retouches gratuites")),
                createTierInfo("platinum", 500000, 3.0, List.of("3x points", "Service VIP", "Créations exclusives"))
        );

        Map<String, Object> result = new HashMap<>();
        result.put("tiers", tiers);
        result.put("redemption_rate", "100 points = 1000 DZD");

        return result;
    }

    private Map<String, Object> createTierInfo(String name, int minSpent, double multiplier, List<String> benefits) {
        Map<String, Object> tier = new HashMap<>();
        tier.put("name", name);
        tier.put("min_spent", minSpent);
        tier.put("multiplier", multiplier);
        tier.put("benefits", benefits);
        return tier;
    }

    private String calculateTier(double totalSpent) {
        if (totalSpent >= 500000) return "platinum";
        if (totalSpent >= 200000) return "gold";
        if (totalSpent >= 50000) return "silver";
        return "bronze";
    }

    private double getTierMultiplier(String tier) {
        return switch (tier) {
            case "platinum" -> 3.0;
            case "gold" -> 2.0;
            case "silver" -> 1.5;
            default -> 1.0;
        };
    }

    private Map<String, Object> getNextTierInfo(String currentTier, double totalSpent) {
        Map<String, Object> tiers = Map.of(
                "bronze", Map.of("next", "silver", "required", 50000),
                "silver", Map.of("next", "gold", "required", 200000),
                "gold", Map.of("next", "platinum", "required", 500000),
                "platinum", Map.of("next", (Object) null, "required", (Object) null)
        );

        @SuppressWarnings("unchecked")
        Map<String, Object> tierInfo = (Map<String, Object>) tiers.getOrDefault(currentTier, tiers.get("bronze"));
        
        Map<String, Object> result = new HashMap<>();
        if (tierInfo.get("next") != null) {
            int required = (int) tierInfo.get("required");
            result.put("next_tier", tierInfo.get("next"));
            result.put("amount_needed", Math.max(0, required - totalSpent));
            result.put("progress_percent", Math.min(100, (totalSpent / required) * 100));
        } else {
            result.put("next_tier", null);
            result.put("amount_needed", 0);
            result.put("progress_percent", 100);
        }
        return result;
    }
}
