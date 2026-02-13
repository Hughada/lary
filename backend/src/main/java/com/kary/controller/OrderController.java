package com.kary.controller;

import com.kary.dto.CreateOrderRequest;
import com.kary.dto.OrderDTO;
import com.kary.model.User;
import com.kary.service.AuthService;
import com.kary.service.OrderService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;
    private final AuthService authService;

    @GetMapping
    public ResponseEntity<?> getOrders(HttpServletRequest request) {
        try {
            User user = authService.requireAuth(request);
            List<OrderDTO> orders;
            if ("admin".equals(user.getRole())) {
                orders = orderService.getAllOrders();
            } else {
                orders = orderService.getOrdersByUser(user.getUserId());
            }
            return ResponseEntity.ok(orders.stream().map(this::toMap).toList());
        } catch (Exception e) {
            return ResponseEntity.status(401).body(Map.of("detail", e.getMessage()));
        }
    }

    @PostMapping
    public ResponseEntity<?> createOrder(@RequestBody CreateOrderRequest request, HttpServletRequest httpRequest) {
        try {
            User user = authService.requireAuth(httpRequest);
            OrderDTO order = orderService.createOrder(request, user);
            return ResponseEntity.ok(toMap(order));
        } catch (Exception e) {
            return ResponseEntity.status(401).body(Map.of("detail", e.getMessage()));
        }
    }

    @PutMapping("/{orderId}/status")
    public ResponseEntity<?> updateOrderStatus(
            @PathVariable String orderId,
            @RequestParam String status,
            HttpServletRequest request
    ) {
        try {
            authService.requireAdmin(request);
            return orderService.updateOrderStatus(orderId, status)
                    .map(o -> ResponseEntity.ok(Map.of("message", "Statut mis à jour")))
                    .orElse(ResponseEntity.notFound().build());
        } catch (Exception e) {
            return ResponseEntity.status(403).body(Map.of("detail", e.getMessage()));
        }
    }

    private Map<String, Object> toMap(OrderDTO dto) {
        Map<String, Object> map = new HashMap<>();
        map.put("order_id", dto.getOrderId());
        map.put("user_id", dto.getUserId());
        map.put("items", dto.getItems());
        map.put("total", dto.getTotal());
        map.put("status", dto.getStatus());
        map.put("payment_status", dto.getPaymentStatus());
        map.put("payment_method", dto.getPaymentMethod());
        map.put("shipping_address", dto.getShippingAddress());
        map.put("invoice_url", dto.getInvoiceUrl());
        map.put("created_at", dto.getCreatedAt());
        map.put("updated_at", dto.getUpdatedAt());
        return map;
    }
}
