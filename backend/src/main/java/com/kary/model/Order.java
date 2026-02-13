package com.kary.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;

import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "orders")
public class Order {
    
    @Id
    private String id;
    
    @Field("order_id")
    private String orderId;
    
    @Field("user_id")
    private String userId;
    
    @Builder.Default
    private List<CartItem> items = new ArrayList<>();
    
    private Double total;
    
    @Builder.Default
    private String status = "en_attente";
    
    @Field("payment_status")
    @Builder.Default
    private String paymentStatus = "en_attente";
    
    @Field("payment_method")
    @Builder.Default
    private String paymentMethod = "paiement_livraison";
    
    @Field("shipping_address")
    @Builder.Default
    private Map<String, String> shippingAddress = new HashMap<>();
    
    @Field("invoice_url")
    private String invoiceUrl;
    
    @Field("created_at")
    @Builder.Default
    private Instant createdAt = Instant.now();
    
    @Field("updated_at")
    @Builder.Default
    private Instant updatedAt = Instant.now();
}
