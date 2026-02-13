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
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "retouche_requests")
public class RetoucheRequest {
    
    @Id
    private String id;
    
    @Field("request_id")
    private String requestId;
    
    @Field("user_id")
    private String userId;
    
    private String name;
    private String phone;
    private String email;
    
    @Field("request_type")
    private String requestType;
    
    @Field("garment_type")
    private String garmentType;
    
    private String description;
    
    @Builder.Default
    private List<String> photos = new ArrayList<>();
    
    @Builder.Default
    private String status = "nouvelle";
    
    private Double devis;
    
    @Field("devis_validated")
    @Builder.Default
    private Boolean devisValidated = false;
    
    @Field("created_at")
    @Builder.Default
    private Instant createdAt = Instant.now();
    
    @Field("updated_at")
    @Builder.Default
    private Instant updatedAt = Instant.now();
}
