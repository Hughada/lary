package com.kary.controller;

import com.kary.model.Payment;
import com.kary.model.User;
import com.kary.repository.OrderRepository;
import com.kary.repository.PaymentRepository;
import com.kary.service.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/payments")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentRepository paymentRepository;
    private final OrderRepository orderRepository;
    private final AuthService authService;

    @PostMapping("/process")
    public ResponseEntity<?> processPayment(
            @RequestParam String order_id,
            @RequestParam String method,
            HttpServletRequest request
    ) {
        try {
            User user = authService.requireAuth(request);
            
            var orderOpt = orderRepository.findByOrderId(order_id);
            if (orderOpt.isEmpty()) {
                return ResponseEntity.notFound().build();
            }
            var order = orderOpt.get();

            // MOCKED: Simulate payment processing
            Payment payment = Payment.builder()
                    .paymentId("pay_" + UUID.randomUUID().toString().substring(0, 12))
                    .orderId(order_id)
                    .method(method)
                    .amount(order.getTotal())
                    .status("success")
                    .transactionId("TXN_" + UUID.randomUUID().toString().substring(0, 12))
                    .build();
            paymentRepository.save(payment);

            // Update order payment status
            order.setPaymentStatus("payé");
            order.setUpdatedAt(Instant.now());
            orderRepository.save(order);

            return ResponseEntity.ok(Map.of(
                    "status", "success",
                    "transaction_id", payment.getTransactionId(),
                    "message", "Paiement simulé avec succès (MOCKED)"
            ));
        } catch (Exception e) {
            return ResponseEntity.status(401).body(Map.of("detail", e.getMessage()));
        }
    }
}
