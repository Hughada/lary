package com.kary.controller;

import com.kary.dto.ContactDTO;
import com.kary.entity.ContactMessage;
import com.kary.repository.ContactMessageRepository;
import com.kary.service.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/contact")
@RequiredArgsConstructor
public class ContactController {

    private final ContactMessageRepository contactRepository;
    private final AuthService authService;

    @GetMapping
    public ResponseEntity<?> getAllMessages(HttpServletRequest request) {
        try {
            authService.requireAdmin(request);
            List<ContactMessage> messages = contactRepository.findAll();
            return ResponseEntity.ok(messages.stream().map(this::toMap).toList());
        } catch (Exception e) {
            return ResponseEntity.status(403).body(Map.of("detail", e.getMessage()));
        }
    }

    @PostMapping
    public ResponseEntity<?> createMessage(@RequestBody ContactDTO dto) {
        ContactMessage message = ContactMessage.builder()
                .messageId("msg_" + UUID.randomUUID().toString().substring(0, 12))
                .name(dto.getName())
                .email(dto.getEmail())
                .phone(dto.getPhone())
                .subject(dto.getSubject())
                .message(dto.getMessage())
                .isRead(false)
                .build();

        ContactMessage saved = contactRepository.save(message);
        return ResponseEntity.ok(toMap(saved));
    }

    @PutMapping("/{messageId}/read")
    public ResponseEntity<?> markAsRead(@PathVariable String messageId, HttpServletRequest request) {
        try {
            authService.requireAdmin(request);
            
            return contactRepository.findByMessageId(messageId)
                    .map(message -> {
                        message.setIsRead(true);
                        return ResponseEntity.ok(toMap(contactRepository.save(message)));
                    })
                    .orElse(ResponseEntity.notFound().build());
        } catch (Exception e) {
            return ResponseEntity.status(403).body(Map.of("detail", e.getMessage()));
        }
    }

    private Map<String, Object> toMap(ContactMessage m) {
        Map<String, Object> map = new HashMap<>();
        map.put("message_id", m.getMessageId());
        map.put("name", m.getName());
        map.put("email", m.getEmail());
        map.put("phone", m.getPhone());
        map.put("subject", m.getSubject());
        map.put("message", m.getMessage());
        map.put("is_read", m.getIsRead());
        map.put("created_at", m.getCreatedAt().toString());
        return map;
    }
}
