package com.kary.dto;

import lombok.*;
import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OrderDTO {
    private String orderId;
    private String userId;
    private List<OrderItemDTO> items;
    private Double total;
    private String status;
    private String paymentStatus;
    private String paymentMethod;
    private Map<String, String> shippingAddress;
    private String invoiceUrl;
    private String createdAt;
    private String updatedAt;
}
