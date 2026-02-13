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
@Document(collection = "loyalty_transactions")
public class LoyaltyTransaction {
    
    @Id
    private String id;
    
    @Field("transaction_id")
    private String transactionId;
    
    @Field("user_id")
    private String userId;
    
    private Integer points;
    private String type; // earn, redeem
    private String description;
    
    @Field("order_id")
    private String orderId;
    
    @Field("created_at")
    @Builder.Default
    private Instant createdAt = Instant.now();
}
