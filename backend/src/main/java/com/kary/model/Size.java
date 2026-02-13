package com.kary.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;

import java.time.Instant;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "sizes")
public class Size {
    
    @Id
    private String id;
    
    @Field("size_id")
    private String sizeId;
    
    private String name;
    private Map<String, Double> measurements;
    
    @Field("is_custom")
    @Builder.Default
    private Boolean isCustom = false;
    
    @Field("created_at")
    @Builder.Default
    private Instant createdAt = Instant.now();
}
