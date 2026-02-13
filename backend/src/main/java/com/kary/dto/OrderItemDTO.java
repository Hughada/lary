package com.kary.dto;

import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OrderItemDTO {
    private String productId;
    private String productName;
    private Double price;
    private Integer quantity;
    private String size;
    private String color;
    private String image;
}
