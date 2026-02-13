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
@Document(collection = "users")
public class User {
    
    @Id
    private String id;
    
    @Field("user_id")
    private String userId;
    
    private String email;
    private String name;
    private String picture;
    private String phone;
    
    @Builder.Default
    private String role = "cliente";
    
    @Field("created_at")
    @Builder.Default
    private Instant createdAt = Instant.now();
}
