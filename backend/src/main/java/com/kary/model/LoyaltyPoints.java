package com.kary.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "loyalty_points")
public class LoyaltyPoints {
    
    @Id
    private String id;
    
    @Field("loyalty_id")
    private String loyaltyId;
    
    @Field("user_id")
    private String userId;
    
    @Builder.Default
    private Integer points = 0;
    
    @Builder.Default
    private String tier = "bronze";
    
    @Field("total_spent")
    @Builder.Default
    private Double totalSpent = 0.0;
    
    @Field("created_at")
    @Builder.Default
    private Instant createdAt = Instant.now();
    
    @Field("updated_at")
    @Builder.Default
    private Instant updatedAt = Instant.now();
}
