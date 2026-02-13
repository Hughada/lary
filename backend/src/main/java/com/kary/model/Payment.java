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
@Document(collection = "payments")
public class Payment {
    
    @Id
    private String id;
    
    @Field("payment_id")
    private String paymentId;
    
    @Field("order_id")
    private String orderId;
    
    private String method;
    private Double amount;
    
    @Builder.Default
    private String status = "en_attente";
    
    @Field("transaction_id")
    private String transactionId;
    
    @Field("created_at")
    @Builder.Default
    private Instant createdAt = Instant.now();
}
