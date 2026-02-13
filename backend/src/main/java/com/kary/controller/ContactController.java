package com.kary.controller;

import com.kary.model.ContactMessage;
import com.kary.repository.ContactMessageRepository;
import com.kary.service.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/contact")
@RequiredArgsConstructor
public class ContactController {

    private final ContactMessageRepository contactMessageRepository;
    private final AuthService authService;

    @GetMapping
    public ResponseEntity<?> getContactMessages(HttpServletRequest request) {
        try {
            authService.requireAdmin(request);
            return ResponseEntity.ok(contactMessageRepository.findAll().stream().map(this::toMap).toList());
        } catch (Exception e) {
            return ResponseEntity.status(403).body(Map.of("detail", e.getMessage()));
        }
    }

    @PostMapping
    public ResponseEntity<?> createContactMessage(@RequestBody Map<String, String> body) {
        ContactMessage message = ContactMessage.builder()
                .messageId("msg_" + UUID.randomUUID().toString().substring(0, 12))
                .name(body.get("name"))
                .email(body.get("email"))
                .subject(body.get("subject"))
                .message(body.get("message"))
                .build();

        contactMessageRepository.save(message);
        return ResponseEntity.ok(toMap(message));
    }

    @PutMapping("/{messageId}/read")
    public ResponseEntity<?> markMessageRead(@PathVariable String messageId, HttpServletRequest request) {
        try {
            authService.requireAdmin(request);
            
            return contactMessageRepository.findByMessageId(messageId)
                    .map(msg -> {
                        msg.setIsRead(true);
                        contactMessageRepository.save(msg);
                        return ResponseEntity.ok(Map.of("message", "Message marqué comme lu"));
                    })
                    .orElse(ResponseEntity.notFound().build());
        } catch (Exception e) {
            return ResponseEntity.status(403).body(Map.of("detail", e.getMessage()));
        }
    }

    private Map<String, Object> toMap(ContactMessage msg) {
        Map<String, Object> map = new HashMap<>();
        map.put("message_id", msg.getMessageId());
        map.put("name", msg.getName());
        map.put("email", msg.getEmail());
        map.put("subject", msg.getSubject());
        map.put("message", msg.getMessage());
        map.put("is_read", msg.getIsRead());
        map.put("created_at", msg.getCreatedAt().toString());
        return map;
    }
}
