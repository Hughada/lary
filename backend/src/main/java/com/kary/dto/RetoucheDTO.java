package com.kary.dto;

import lombok.*;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RetoucheDTO {
    private String requestId;
    private String userId;
    private String name;
    private String email;
    private String phone;
    private String serviceType;
    private String description;
    private List<String> images;
    private String urgency;
    private String status;
    private Double devis;
    private String createdAt;
    private String updatedAt;
}
