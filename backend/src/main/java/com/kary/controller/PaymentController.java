package com.kary.controller;

import com.kary.entity.Order;
import com.kary.entity.Payment;
import com.kary.repository.OrderRepository;
import com.kary.repository.PaymentRepository;
import com.kary.service.AuthService;
import com.kary.service.OrderService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.UUID;

@Slf4j
@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentRepository paymentRepository;
    private final OrderRepository orderRepository;
    private final OrderService orderService;
    private final AuthService authService;

    /**
     * MOCKED payment processing
     * In production, integrate with real CIB/Edahabia payment gateways
     */
    @PostMapping("/process")
    public ResponseEntity<?> processPayment(
            @RequestParam(name = "order_id") String orderId,
            @RequestParam String method,
            HttpServletRequest request) {
        
        try {
            authService.requireAuth(request);
            
            Order order = orderRepository.findByOrderId(orderId)
                    .orElseThrow(() -> new RuntimeException("Commande non trouvée"));

            // MOCK: Simulate payment processing
            log.info("MOCK PAYMENT: Processing {} payment for order {}", method, orderId);
            
            // Create payment record
            Payment payment = Payment.builder()
                    .paymentId("pay_" + UUID.randomUUID().toString().substring(0, 12))
                    .orderId(orderId)
                    .method(method)
                    .amount(order.getTotal())
                    .status("completed") // MOCK: Always succeed
                    .transactionRef("MOCK_TXN_" + System.currentTimeMillis())
                    .build();
            
            paymentRepository.save(payment);
            
            // Update order payment status
            orderService.updatePaymentStatus(orderId, "payé");
            
            return ResponseEntity.ok(Map.of(
                "success", true,
                "payment_id", payment.getPaymentId(),
                "status", "completed",
                "message", "Paiement traité avec succès (MODE MOCK)",
                "mock", true
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(
                "success", false,
                "detail", e.getMessage()
            ));
        }
    }

    @GetMapping("/status/{paymentId}")
    public ResponseEntity<?> getPaymentStatus(@PathVariable String paymentId) {
        return paymentRepository.findByPaymentId(paymentId)
                .map(payment -> ResponseEntity.ok(Map.of(
                    "payment_id", payment.getPaymentId(),
                    "order_id", payment.getOrderId(),
                    "status", payment.getStatus(),
                    "method", payment.getMethod(),
                    "amount", payment.getAmount()
                )))
                .orElse(ResponseEntity.notFound().build());
    }
}
