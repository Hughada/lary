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
@Document(collection = "products")
public class Product {
    
    @Id
    private String id;
    
    @Field("product_id")
    private String productId;
    
    private String name;
    private String description;
    
    @Field("category_id")
    private String categoryId;
    
    private Double price;
    
    @Builder.Default
    private List<String> images = new ArrayList<>();
    
    @Builder.Default
    private List<String> colors = new ArrayList<>();
    
    @Field("sizes_available")
    @Builder.Default
    private List<String> sizesAvailable = new ArrayList<>();
    
    @Builder.Default
    private Integer stock = 0;
    
    @Builder.Default
    private String status = "disponible";
    
    @Field("is_custom")
    @Builder.Default
    private Boolean isCustom = false;
    
    @Builder.Default
    private Boolean featured = false;
    
    @Field("created_at")
    @Builder.Default
    private Instant createdAt = Instant.now();
    
    @Field("updated_at")
    @Builder.Default
    private Instant updatedAt = Instant.now();
}
