package com.kary.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;

@Entity
@Table(name = "sizes")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Size {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "size_id", unique = true, nullable = false)
    private String sizeId;
    
    @Column(nullable = false)
    private String name;
    
    private String description;
    
    @Column(name = "display_order")
    @Builder.Default
    private Integer displayOrder = 0;
    
    @Column(name = "created_at")
    @Builder.Default
    private Instant createdAt = Instant.now();
}
