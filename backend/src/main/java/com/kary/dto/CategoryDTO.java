package com.kary.dto;

import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CategoryDTO {
    private String categoryId;
    private String name;
    private String description;
    private String image;
    private Integer displayOrder;
    private String createdAt;
}
