package com.kary.controller;

import com.kary.dto.OrderDTO;
import com.kary.entity.User;
import com.kary.service.AuthService;
import com.kary.service.InvoiceService;
import com.kary.service.OrderService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;
    private final AuthService authService;
    private final InvoiceService invoiceService;

    @GetMapping
    public ResponseEntity<?> getAllOrders(HttpServletRequest request) {
        try {
            User user = authService.requireAuth(request);
            List<Map<String, Object>> orders;
            
            if ("admin".equals(user.getRole())) {
                orders = orderService.getAllOrders().stream()
                        .map(this::toMap)
                        .toList();
            } else {
                orders = orderService.getOrdersByUser(user.getUserId()).stream()
                        .map(this::toMap)
                        .toList();
            }
            
            return ResponseEntity.ok(orders);
        } catch (Exception e) {
            return ResponseEntity.status(401).body(Map.of("detail", e.getMessage()));
        }
    }

    @GetMapping("/{orderId}")
    public ResponseEntity<?> getOrder(@PathVariable String orderId, HttpServletRequest request) {
        try {
            authService.requireAuth(request);
            return orderService.getOrderById(orderId)
                    .map(o -> ResponseEntity.ok(toMap(o)))
                    .orElse(ResponseEntity.notFound().build());
        } catch (Exception e) {
            return ResponseEntity.status(401).body(Map.of("detail", e.getMessage()));
        }
    }

    @PostMapping
    public ResponseEntity<?> createOrder(@RequestBody OrderDTO dto, HttpServletRequest request) {
        try {
            User user = authService.requireAuth(request);
            OrderDTO created = orderService.createOrder(dto, user.getUserId());
            return ResponseEntity.ok(toMap(created));
        } catch (Exception e) {
            return ResponseEntity.status(401).body(Map.of("detail", e.getMessage()));
        }
    }

    @PutMapping("/{orderId}/status")
    public ResponseEntity<?> updateOrderStatus(
            @PathVariable String orderId,
            @RequestParam String status,
            HttpServletRequest request) {
        try {
            authService.requireAdmin(request);
            return orderService.updateOrderStatus(orderId, status)
                    .map(o -> ResponseEntity.ok(toMap(o)))
                    .orElse(ResponseEntity.notFound().build());
        } catch (Exception e) {
            return ResponseEntity.status(403).body(Map.of("detail", e.getMessage()));
        }
    }

    @GetMapping("/{orderId}/invoice")
    public ResponseEntity<?> getInvoice(@PathVariable String orderId, HttpServletRequest request) {
        try {
            authService.requireAuth(request);
            byte[] pdfBytes = invoiceService.generateInvoice(orderId);
            
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_PDF);
            headers.setContentDispositionFormData("attachment", "facture_" + orderId + ".pdf");
            
            return ResponseEntity.ok()
                    .headers(headers)
                    .body(pdfBytes);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("detail", e.getMessage()));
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
