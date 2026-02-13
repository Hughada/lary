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
public class AdminStatsDTO {
    private Long totalProducts;
    private Long totalOrders;
    private Long totalRetouche;
    private Long totalMessages;
    private Long unreadMessages;
    private Double totalRevenue;
    private List<ProductDTO> lowStockProducts;
    private List<OrderDTO> recentOrders;
    private Long pendingRetouche;
}
