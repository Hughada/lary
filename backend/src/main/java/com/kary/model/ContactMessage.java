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
@Document(collection = "contact_messages")
public class ContactMessage {
    
    @Id
    private String id;
    
    @Field("message_id")
    private String messageId;
    
    private String name;
    private String email;
    private String subject;
    private String message;
    
    @Field("is_read")
    @Builder.Default
    private Boolean isRead = false;
    
    @Field("created_at")
    @Builder.Default
    private Instant createdAt = Instant.now();
}
