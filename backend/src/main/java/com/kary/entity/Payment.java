package com.kary.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;

@Entity
@Table(name = "payments")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Payment {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "payment_id", unique = true, nullable = false)
    private String paymentId;
    
    @Column(name = "order_id", nullable = false)
    private String orderId;
    
    @Column(nullable = false)
    private String method;
    
    @Column(nullable = false)
    private Double amount;
    
    @Builder.Default
    private String status = "en_attente";
    
    @Column(name = "transaction_ref")
    private String transactionRef;
    
    @Column(name = "created_at")
    @Builder.Default
    private Instant createdAt = Instant.now();
}
