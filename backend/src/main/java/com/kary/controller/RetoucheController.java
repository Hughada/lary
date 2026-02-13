package com.kary.controller;

import com.kary.dto.RetoucheDTO;
import com.kary.entity.RetoucheRequest;
import com.kary.entity.User;
import com.kary.repository.RetoucheRequestRepository;
import com.kary.service.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/retouche")
@RequiredArgsConstructor
public class RetoucheController {

    private final RetoucheRequestRepository retoucheRepository;
    private final AuthService authService;

    @GetMapping
    public ResponseEntity<?> getAllRequests(HttpServletRequest request) {
        try {
            User user = authService.requireAuth(request);
            List<RetoucheRequest> requests;
            
            if ("admin".equals(user.getRole())) {
                requests = retoucheRepository.findAll();
            } else {
                requests = retoucheRepository.findByUserId(user.getUserId());
            }
            
            return ResponseEntity.ok(requests.stream().map(this::toMap).toList());
        } catch (Exception e) {
            return ResponseEntity.status(401).body(Map.of("detail", e.getMessage()));
        }
    }

    @PostMapping
    public ResponseEntity<?> createRequest(@RequestBody RetoucheDTO dto, HttpServletRequest request) {
        String userId = authService.getCurrentUser(request)
                .map(User::getUserId)
                .orElse(null);

        RetoucheRequest retouche = RetoucheRequest.builder()
                .requestId("ret_" + UUID.randomUUID().toString().substring(0, 12))
                .userId(userId)
                .name(dto.getName())
                .email(dto.getEmail())
                .phone(dto.getPhone())
                .serviceType(dto.getServiceType())
                .description(dto.getDescription())
                .images(dto.getImages() != null ? dto.getImages() : List.of())
                .urgency(dto.getUrgency() != null ? dto.getUrgency() : "normale")
                .status("nouveau")
                .build();

        RetoucheRequest saved = retoucheRepository.save(retouche);
        return ResponseEntity.ok(toMap(saved));
    }

    @PutMapping("/{requestId}/status")
    public ResponseEntity<?> updateStatus(
            @PathVariable String requestId,
            @RequestParam String status,
            @RequestParam(required = false) Double devis,
            HttpServletRequest request) {
        try {
            authService.requireAdmin(request);
            
            return retoucheRepository.findByRequestId(requestId)
                    .map(retouche -> {
                        retouche.setStatus(status);
                        if (devis != null) {
                            retouche.setDevis(devis);
                        }
                        retouche.setUpdatedAt(Instant.now());
                        return ResponseEntity.ok(toMap(retoucheRepository.save(retouche)));
                    })
                    .orElse(ResponseEntity.notFound().build());
        } catch (Exception e) {
            return ResponseEntity.status(403).body(Map.of("detail", e.getMessage()));
        }
    }

    private Map<String, Object> toMap(RetoucheRequest r) {
        Map<String, Object> map = new HashMap<>();
        map.put("request_id", r.getRequestId());
        map.put("user_id", r.getUserId());
        map.put("name", r.getName());
        map.put("email", r.getEmail());
        map.put("phone", r.getPhone());
        map.put("service_type", r.getServiceType());
        map.put("description", r.getDescription());
        map.put("images", r.getImages());
        map.put("urgency", r.getUrgency());
        map.put("status", r.getStatus());
        map.put("devis", r.getDevis());
        map.put("created_at", r.getCreatedAt().toString());
        map.put("updated_at", r.getUpdatedAt().toString());
        return map;
    }
}
