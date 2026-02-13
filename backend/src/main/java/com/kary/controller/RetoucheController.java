package com.kary.controller;

import com.kary.model.RetoucheRequest;
import com.kary.model.User;
import com.kary.repository.RetoucheRequestRepository;
import com.kary.service.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.*;

@RestController
@RequestMapping("/retouche")
@RequiredArgsConstructor
public class RetoucheController {

    private final RetoucheRequestRepository retoucheRequestRepository;
    private final AuthService authService;

    @GetMapping
    public ResponseEntity<?> getRetoucheRequests(HttpServletRequest request) {
        try {
            User user = authService.requireAuth(request);
            List<RetoucheRequest> requests;
            if ("admin".equals(user.getRole())) {
                requests = retoucheRequestRepository.findAll();
            } else {
                requests = retoucheRequestRepository.findByUserId(user.getUserId());
            }
            return ResponseEntity.ok(requests.stream().map(this::toMap).toList());
        } catch (Exception e) {
            return ResponseEntity.status(401).body(Map.of("detail", e.getMessage()));
        }
    }

    @PostMapping
    @SuppressWarnings("unchecked")
    public ResponseEntity<?> createRetoucheRequest(@RequestBody Map<String, Object> body, HttpServletRequest request) {
        String userId = null;
        try {
            User user = authService.getCurrentUser(request).orElse(null);
            if (user != null) {
                userId = user.getUserId();
            }
        } catch (Exception ignored) {}

        RetoucheRequest retouche = RetoucheRequest.builder()
                .requestId("ret_" + UUID.randomUUID().toString().substring(0, 12))
                .userId(userId)
                .name((String) body.get("name"))
                .phone((String) body.get("phone"))
                .email((String) body.get("email"))
                .requestType((String) body.get("request_type"))
                .garmentType((String) body.get("garment_type"))
                .description((String) body.get("description"))
                .photos(body.get("photos") != null ? (List<String>) body.get("photos") : new ArrayList<>())
                .build();

        retoucheRequestRepository.save(retouche);
        return ResponseEntity.ok(toMap(retouche));
    }

    @PutMapping("/{requestId}/status")
    public ResponseEntity<?> updateRetoucheStatus(
            @PathVariable String requestId,
            @RequestParam String status,
            @RequestParam(required = false) Double devis,
            HttpServletRequest request
    ) {
        try {
            authService.requireAdmin(request);
            
            return retoucheRequestRepository.findByRequestId(requestId)
                    .map(retouche -> {
                        retouche.setStatus(status);
                        if (devis != null) {
                            retouche.setDevis(devis);
                        }
                        retouche.setUpdatedAt(Instant.now());
                        retoucheRequestRepository.save(retouche);
                        return ResponseEntity.ok(Map.of("message", "Statut mis à jour"));
                    })
                    .orElse(ResponseEntity.notFound().build());
        } catch (Exception e) {
            return ResponseEntity.status(403).body(Map.of("detail", e.getMessage()));
        }
    }

    private Map<String, Object> toMap(RetoucheRequest req) {
        Map<String, Object> map = new HashMap<>();
        map.put("request_id", req.getRequestId());
        map.put("user_id", req.getUserId());
        map.put("name", req.getName());
        map.put("phone", req.getPhone());
        map.put("email", req.getEmail());
        map.put("request_type", req.getRequestType());
        map.put("garment_type", req.getGarmentType());
        map.put("description", req.getDescription());
        map.put("photos", req.getPhotos());
        map.put("status", req.getStatus());
        map.put("devis", req.getDevis());
        map.put("devis_validated", req.getDevisValidated());
        map.put("created_at", req.getCreatedAt().toString());
        map.put("updated_at", req.getUpdatedAt().toString());
        return map;
    }
}
