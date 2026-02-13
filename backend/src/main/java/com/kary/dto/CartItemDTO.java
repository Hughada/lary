package com.kary.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CartItemDTO {
    private String productId;
    private Integer quantity;
    private String size;
    private Double price;
    private String name;
    private String image;
}
