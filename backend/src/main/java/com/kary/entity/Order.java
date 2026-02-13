package com.kary.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "orders")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Order {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "order_id", unique = true, nullable = false)
    private String orderId;
    
    @Column(name = "user_id", nullable = false)
    private String userId;
    
    @OneToMany(cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    @JoinColumn(name = "order_id", referencedColumnName = "order_id")
    @Builder.Default
    private List<OrderItem> items = new ArrayList<>();
    
    @Column(nullable = false)
    private Double total;
    
    @Builder.Default
    private String status = "en_attente";
    
    @Column(name = "payment_status")
    @Builder.Default
    private String paymentStatus = "en_attente";
    
    @Column(name = "payment_method")
    @Builder.Default
    private String paymentMethod = "paiement_livraison";
    
    @Column(name = "shipping_name")
    private String shippingName;
    
    @Column(name = "shipping_address")
    private String shippingAddress;
    
    @Column(name = "shipping_city")
    private String shippingCity;
    
    @Column(name = "shipping_wilaya")
    private String shippingWilaya;
    
    @Column(name = "shipping_phone")
    private String shippingPhone;
    
    @Column(name = "invoice_url")
    private String invoiceUrl;
    
    @Column(name = "created_at")
    @Builder.Default
    private Instant createdAt = Instant.now();
    
    @Column(name = "updated_at")
    @Builder.Default
    private Instant updatedAt = Instant.now();
}
