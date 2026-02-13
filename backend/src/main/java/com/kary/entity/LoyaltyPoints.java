package com.kary.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;

@Entity
@Table(name = "loyalty_points")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LoyaltyPoints {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "user_id", unique = true, nullable = false)
    private String userId;
    
    @Builder.Default
    private Integer points = 0;
    
    @Column(name = "total_spent")
    @Builder.Default
    private Double totalSpent = 0.0;
    
    @Builder.Default
    private String tier = "bronze";
    
    @Column(name = "created_at")
    @Builder.Default
    private Instant createdAt = Instant.now();
    
    @Column(name = "updated_at")
    @Builder.Default
    private Instant updatedAt = Instant.now();
}
