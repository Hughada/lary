package com.kary.dto;

import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SizeDTO {
    private String sizeId;
    private String name;
    private String description;
    private Integer displayOrder;
    private String createdAt;
}
