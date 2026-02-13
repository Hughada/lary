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
@Document(collection = "categories")
public class Category {
    
    @Id
    private String id;
    
    @Field("category_id")
    private String categoryId;
    
    private String name;
    private String slug;
    private String description;
    
    @Field("parent_id")
    private String parentId;
    
    @Field("image_url")
    private String imageUrl;
    
    @Field("is_active")
    @Builder.Default
    private Boolean isActive = true;
    
    @Field("created_at")
    @Builder.Default
    private Instant createdAt = Instant.now();
}
