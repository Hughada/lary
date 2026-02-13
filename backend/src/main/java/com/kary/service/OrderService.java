package com.kary.service;

import com.kary.dto.OrderDTO;
import com.kary.dto.OrderItemDTO;
import com.kary.entity.Order;
import com.kary.entity.OrderItem;
import com.kary.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepository;
    private final ProductService productService;

    public List<OrderDTO> getAllOrders() {
        return orderRepository.findAll().stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public List<OrderDTO> getOrdersByUser(String userId) {
        return orderRepository.findByUserId(userId).stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public Optional<OrderDTO> getOrderById(String orderId) {
        return orderRepository.findByOrderId(orderId)
                .map(this::toDTO);
    }

    @Transactional
    public OrderDTO createOrder(OrderDTO dto, String userId) {
        List<OrderItem> items = dto.getItems().stream()
                .map(itemDto -> OrderItem.builder()
                        .productId(itemDto.getProductId())
                        .productName(itemDto.getProductName())
                        .price(itemDto.getPrice())
                        .quantity(itemDto.getQuantity())
                        .size(itemDto.getSize())
                        .color(itemDto.getColor())
                        .image(itemDto.getImage())
                        .build())
                .collect(Collectors.toList());

        Map<String, String> shipping = dto.getShippingAddress();
        
        Order order = Order.builder()
                .orderId("ord_" + UUID.randomUUID().toString().substring(0, 12))
                .userId(userId)
                .items(items)
                .total(dto.getTotal())
                .status("en_attente")
                .paymentStatus("en_attente")
                .paymentMethod(dto.getPaymentMethod() != null ? dto.getPaymentMethod() : "paiement_livraison")
                .shippingName(shipping != null ? shipping.get("name") : null)
                .shippingAddress(shipping != null ? shipping.get("address") : null)
                .shippingCity(shipping != null ? shipping.get("city") : null)
                .shippingWilaya(shipping != null ? shipping.get("wilaya") : null)
                .shippingPhone(shipping != null ? shipping.get("phone") : null)
                .build();

        Order saved = orderRepository.save(order);

        // Update stock for each item
        for (OrderItem item : items) {
            productService.updateStock(item.getProductId(), item.getQuantity());
        }

        return toDTO(saved);
    }

    @Transactional
    public Optional<OrderDTO> updateOrderStatus(String orderId, String status) {
        return orderRepository.findByOrderId(orderId)
                .map(order -> {
                    order.setStatus(status);
                    order.setUpdatedAt(Instant.now());
                    return toDTO(orderRepository.save(order));
                });
    }

    @Transactional
    public Optional<OrderDTO> updatePaymentStatus(String orderId, String paymentStatus) {
        return orderRepository.findByOrderId(orderId)
                .map(order -> {
                    order.setPaymentStatus(paymentStatus);
                    order.setUpdatedAt(Instant.now());
                    return toDTO(orderRepository.save(order));
                });
    }

    @Transactional
    public void setInvoiceUrl(String orderId, String invoiceUrl) {
        orderRepository.findByOrderId(orderId)
                .ifPresent(order -> {
                    order.setInvoiceUrl(invoiceUrl);
                    orderRepository.save(order);
                });
    }

    private OrderDTO toDTO(Order order) {
        Map<String, String> shippingAddress = new HashMap<>();
        if (order.getShippingName() != null) shippingAddress.put("name", order.getShippingName());
        if (order.getShippingAddress() != null) shippingAddress.put("address", order.getShippingAddress());
        if (order.getShippingCity() != null) shippingAddress.put("city", order.getShippingCity());
        if (order.getShippingWilaya() != null) shippingAddress.put("wilaya", order.getShippingWilaya());
        if (order.getShippingPhone() != null) shippingAddress.put("phone", order.getShippingPhone());

        List<OrderItemDTO> items = order.getItems().stream()
                .map(item -> OrderItemDTO.builder()
                        .productId(item.getProductId())
                        .productName(item.getProductName())
                        .price(item.getPrice())
                        .quantity(item.getQuantity())
                        .size(item.getSize())
                        .color(item.getColor())
                        .image(item.getImage())
                        .build())
                .collect(Collectors.toList());

        return OrderDTO.builder()
                .orderId(order.getOrderId())
                .userId(order.getUserId())
                .items(items)
                .total(order.getTotal())
                .status(order.getStatus())
                .paymentStatus(order.getPaymentStatus())
                .paymentMethod(order.getPaymentMethod())
                .shippingAddress(shippingAddress)
                .invoiceUrl(order.getInvoiceUrl())
                .createdAt(order.getCreatedAt().toString())
                .updatedAt(order.getUpdatedAt().toString())
                .build();
    }
}
