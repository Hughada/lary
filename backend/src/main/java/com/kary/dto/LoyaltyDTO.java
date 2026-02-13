package com.kary.dto;

import lombok.*;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LoyaltyDTO {
    private String userId;
    private Integer points;
    private Double totalSpent;
    private String tier;
    private Double multiplier;
    private List<String> benefits;
    private Integer nextTierAt;
    private String createdAt;
    private String updatedAt;
}
