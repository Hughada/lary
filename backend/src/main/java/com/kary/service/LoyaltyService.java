package com.kary.service;

import com.kary.dto.LoyaltyDTO;
import com.kary.entity.LoyaltyPoints;
import com.kary.entity.LoyaltyTransaction;
import com.kary.entity.Order;
import com.kary.repository.LoyaltyPointsRepository;
import com.kary.repository.LoyaltyTransactionRepository;
import com.kary.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.*;

@Service
@RequiredArgsConstructor
public class LoyaltyService {

    private final LoyaltyPointsRepository loyaltyPointsRepository;
    private final LoyaltyTransactionRepository loyaltyTransactionRepository;
    private final OrderRepository orderRepository;

    // Tier thresholds in DZD
    private static final Map<String, Double> TIER_THRESHOLDS = Map.of(
            "bronze", 0.0,
            "silver", 50000.0,
            "gold", 200000.0,
            "platinum", 500000.0
    );

    // Tier multipliers
    private static final Map<String, Double> TIER_MULTIPLIERS = Map.of(
            "bronze", 1.0,
            "silver", 1.5,
            "gold", 2.0,
            "platinum", 3.0
    );

    // Tier benefits
    private static final Map<String, List<String>> TIER_BENEFITS = Map.of(
            "bronze", List.of("1 point par 100 DZD dépensés"),
            "silver", List.of("1.5 points par 100 DZD", "Livraison prioritaire"),
            "gold", List.of("2 points par 100 DZD", "Livraison prioritaire", "Ventes privées", "Retouches gratuites"),
            "platinum", List.of("3 points par 100 DZD", "Livraison prioritaire", "Ventes privées", "Retouches gratuites", "Service VIP", "Créations exclusives")
    );

    public LoyaltyDTO getLoyaltyByUser(String userId) {
        LoyaltyPoints loyalty = loyaltyPointsRepository.findByUserId(userId)
                .orElseGet(() -> createLoyaltyAccount(userId));
        return toDTO(loyalty);
    }

    @Transactional
    public LoyaltyPoints createLoyaltyAccount(String userId) {
        LoyaltyPoints loyalty = LoyaltyPoints.builder()
                .userId(userId)
                .points(0)
                .totalSpent(0.0)
                .tier("bronze")
                .build();
        return loyaltyPointsRepository.save(loyalty);
    }

    @Transactional
    public LoyaltyDTO earnPoints(String userId, String orderId) {
        Optional<Order> orderOpt = orderRepository.findByOrderId(orderId);
        if (orderOpt.isEmpty()) {
            throw new RuntimeException("Commande non trouvée");
        }

        Order order = orderOpt.get();
        LoyaltyPoints loyalty = loyaltyPointsRepository.findByUserId(userId)
                .orElseGet(() -> createLoyaltyAccount(userId));

        // Calculate points: 1 point per 100 DZD * multiplier
        double multiplier = TIER_MULTIPLIERS.getOrDefault(loyalty.getTier(), 1.0);
        int earnedPoints = (int) Math.floor((order.getTotal() / 100) * multiplier);

        // Update loyalty
        loyalty.setPoints(loyalty.getPoints() + earnedPoints);
        loyalty.setTotalSpent(loyalty.getTotalSpent() + order.getTotal());
        loyalty.setTier(calculateTier(loyalty.getTotalSpent()));
        loyalty.setUpdatedAt(Instant.now());
        loyaltyPointsRepository.save(loyalty);

        // Record transaction
        LoyaltyTransaction transaction = LoyaltyTransaction.builder()
                .transactionId("ltx_" + UUID.randomUUID().toString().substring(0, 12))
                .userId(userId)
                .type("earn")
                .points(earnedPoints)
                .description("Points gagnés sur commande " + orderId)
                .orderId(orderId)
                .build();
        loyaltyTransactionRepository.save(transaction);

        return toDTO(loyalty);
    }

    @Transactional
    public Map<String, Object> redeemPoints(String userId, int pointsToRedeem) {
        LoyaltyPoints loyalty = loyaltyPointsRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("Compte fidélité non trouvé"));

        if (pointsToRedeem > loyalty.getPoints()) {
            throw new RuntimeException("Points insuffisants");
        }

        // 100 points = 1000 DZD
        double discount = (pointsToRedeem / 100.0) * 1000;

        // Update loyalty
        loyalty.setPoints(loyalty.getPoints() - pointsToRedeem);
        loyalty.setUpdatedAt(Instant.now());
        loyaltyPointsRepository.save(loyalty);

        // Record transaction
        LoyaltyTransaction transaction = LoyaltyTransaction.builder()
                .transactionId("ltx_" + UUID.randomUUID().toString().substring(0, 12))
                .userId(userId)
                .type("redeem")
                .points(-pointsToRedeem)
                .description("Échange de " + pointsToRedeem + " points pour " + discount + " DZD de réduction")
                .build();
        loyaltyTransactionRepository.save(transaction);

        Map<String, Object> result = new HashMap<>();
        result.put("discount", discount);
        result.put("pointsRedeemed", pointsToRedeem);
        result.put("remainingPoints", loyalty.getPoints());
        return result;
    }

    public List<Map<String, Object>> getTiers() {
        List<Map<String, Object>> tiers = new ArrayList<>();
        
        for (String tier : List.of("bronze", "silver", "gold", "platinum")) {
            Map<String, Object> tierInfo = new HashMap<>();
            tierInfo.put("name", tier);
            tierInfo.put("threshold", TIER_THRESHOLDS.get(tier));
            tierInfo.put("multiplier", TIER_MULTIPLIERS.get(tier));
            tierInfo.put("benefits", TIER_BENEFITS.get(tier));
            tiers.add(tierInfo);
        }
        
        return tiers;
    }

    private String calculateTier(double totalSpent) {
        if (totalSpent >= TIER_THRESHOLDS.get("platinum")) return "platinum";
        if (totalSpent >= TIER_THRESHOLDS.get("gold")) return "gold";
        if (totalSpent >= TIER_THRESHOLDS.get("silver")) return "silver";
        return "bronze";
    }

    private Integer getNextTierThreshold(String tier, double totalSpent) {
        switch (tier) {
            case "bronze": return (int) (TIER_THRESHOLDS.get("silver") - totalSpent);
            case "silver": return (int) (TIER_THRESHOLDS.get("gold") - totalSpent);
            case "gold": return (int) (TIER_THRESHOLDS.get("platinum") - totalSpent);
            default: return null;
        }
    }

    private LoyaltyDTO toDTO(LoyaltyPoints loyalty) {
        return LoyaltyDTO.builder()
                .userId(loyalty.getUserId())
                .points(loyalty.getPoints())
                .totalSpent(loyalty.getTotalSpent())
                .tier(loyalty.getTier())
                .multiplier(TIER_MULTIPLIERS.get(loyalty.getTier()))
                .benefits(TIER_BENEFITS.get(loyalty.getTier()))
                .nextTierAt(getNextTierThreshold(loyalty.getTier(), loyalty.getTotalSpent()))
                .createdAt(loyalty.getCreatedAt().toString())
                .updatedAt(loyalty.getUpdatedAt().toString())
                .build();
    }
}
