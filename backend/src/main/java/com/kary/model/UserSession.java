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
@Document(collection = "user_sessions")
public class UserSession {
    
    @Id
    private String id;
    
    @Field("session_id")
    private String sessionId;
    
    @Field("user_id")
    private String userId;
    
    @Field("session_token")
    private String sessionToken;
    
    @Field("expires_at")
    private Instant expiresAt;
    
    @Field("created_at")
    @Builder.Default
    private Instant createdAt = Instant.now();
}
