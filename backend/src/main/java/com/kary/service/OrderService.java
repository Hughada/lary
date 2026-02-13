package com.kary.service;

import com.kary.dto.AdminStatsDTO;
import com.kary.dto.CartItemDTO;
import com.kary.dto.CreateOrderRequest;
import com.kary.dto.OrderDTO;
import com.kary.model.CartItem;
import com.kary.model.Order;
import com.kary.model.User;
import com.kary.repository.ContactMessageRepository;
import com.kary.repository.OrderRepository;
import com.kary.repository.ProductRepository;
import com.kary.repository.RetoucheRequestRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final ProductService productService;
    private final ContactMessageRepository contactMessageRepository;
    private final RetoucheRequestRepository retoucheRequestRepository;
    private final InvoiceService invoiceService;

    public List<OrderDTO> getAllOrders() {
        return orderRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public List<OrderDTO> getOrdersByUser(String userId) {
        return orderRepository.findByUserId(userId)
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public Optional<OrderDTO> getOrderById(String orderId) {
        return orderRepository.findByOrderId(orderId)
                .map(this::toDTO);
    }

    public OrderDTO createOrder(CreateOrderRequest request, User user) {
        List<CartItem> items = request.getItems().stream()
                .map(dto -> CartItem.builder()
                        .productId(dto.getProductId())
                        .quantity(dto.getQuantity())
                        .size(dto.getSize())
                        .price(dto.getPrice())
                        .name(dto.getName())
                        .image(dto.getImage())
                        .build())
                .collect(Collectors.toList());

        Order order = Order.builder()
                .orderId("ord_" + UUID.randomUUID().toString().substring(0, 12))
                .userId(user.getUserId())
                .items(items)
                .total(request.getTotal())
                .paymentMethod(request.getPaymentMethod())
                .shippingAddress(request.getShippingAddress())
                .build();

        // Generate invoice
        String invoiceUrl = invoiceService.generateInvoice(order, user);
        order.setInvoiceUrl(invoiceUrl);

        Order saved = orderRepository.save(order);

        // Update stock
        for (CartItem item : items) {
            productService.updateStock(item.getProductId(), item.getQuantity());
        }

        return toDTO(saved);
    }

    public Optional<OrderDTO> updateOrderStatus(String orderId, String status) {
        return orderRepository.findByOrderId(orderId)
                .map(order -> {
                    order.setStatus(status);
                    order.setUpdatedAt(Instant.now());
                    return toDTO(orderRepository.save(order));
                });
    }

    public AdminStatsDTO getAdminStats() {
        long totalProducts = productRepository.count();
        long totalOrders = orderRepository.count();
        long totalRetouche = retoucheRequestRepository.count();
        long totalMessages = contactMessageRepository.count();
        long unreadMessages = contactMessageRepository.countByIsRead(false);
        long pendingRetouche = retoucheRequestRepository.countByStatus("nouvelle");

        double totalRevenue = orderRepository.findByPaymentStatus("payé")
                .stream()
                .mapToDouble(Order::getTotal)
                .sum();

        List<OrderDTO> recentOrders = orderRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .limit(5)
                .map(this::toDTO)
                .collect(Collectors.toList());

        return AdminStatsDTO.builder()
                .totalProducts(totalProducts)
                .totalOrders(totalOrders)
                .totalRetouche(totalRetouche)
                .totalMessages(totalMessages)
                .unreadMessages(unreadMessages)
                .totalRevenue(totalRevenue)
                .recentOrders(recentOrders)
                .pendingRetouche(pendingRetouche)
                .lowStockProducts(productService.getLowStockProducts(5))
                .build();
    }

    private OrderDTO toDTO(Order order) {
        List<CartItemDTO> items = order.getItems().stream()
                .map(item -> CartItemDTO.builder()
                        .productId(item.getProductId())
                        .quantity(item.getQuantity())
                        .size(item.getSize())
                        .price(item.getPrice())
                        .name(item.getName())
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
                .shippingAddress(order.getShippingAddress())
                .invoiceUrl(order.getInvoiceUrl())
                .createdAt(order.getCreatedAt().toString())
                .updatedAt(order.getUpdatedAt().toString())
                .build();
    }
}
