package com.kary.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProductDTO {
    private String productId;
    private String name;
    private String description;
    private String categoryId;
    private Double price;
    private List<String> images;
    private List<String> colors;
    private List<String> sizesAvailable;
    private Integer stock;
    private String status;
    private Boolean isCustom;
    private Boolean featured;
    private String createdAt;
    private String updatedAt;
}
