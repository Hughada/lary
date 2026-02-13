package com.kary.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateOrderRequest {
    private List<CartItemDTO> items;
    private Double total;
    private String paymentMethod;
    private Map<String, String> shippingAddress;
}
