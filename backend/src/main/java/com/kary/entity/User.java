package com.kary.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;

@Entity
@Table(name = "users")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class User {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "user_id", unique = true, nullable = false)
    private String userId;
    
    @Column(unique = true, nullable = false)
    private String email;
    
    private String name;
    private String picture;
    private String phone;
    
    @Builder.Default
    private String role = "cliente";
    
    @Column(name = "created_at")
    @Builder.Default
    private Instant createdAt = Instant.now();
}
