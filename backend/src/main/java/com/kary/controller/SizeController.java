package com.kary.controller;

import com.kary.model.Size;
import com.kary.repository.SizeRepository;
import com.kary.service.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/sizes")
@RequiredArgsConstructor
public class SizeController {

    private final SizeRepository sizeRepository;
    private final AuthService authService;

    @GetMapping
    public List<Map<String, Object>> getAllSizes() {
        return sizeRepository.findAll().stream()
                .map(this::toMap)
                .toList();
    }

    @PostMapping
    public ResponseEntity<?> createSize(@RequestBody Map<String, Object> body, HttpServletRequest request) {
        try {
            authService.requireAdmin(request);
            
            @SuppressWarnings("unchecked")
            Map<String, Double> measurements = (Map<String, Double>) body.get("measurements");
            
            Size size = Size.builder()
                    .sizeId("size_" + UUID.randomUUID().toString().substring(0, 12))
                    .name((String) body.get("name"))
                    .measurements(measurements)
                    .isCustom(body.get("is_custom") != null ? (Boolean) body.get("is_custom") : false)
                    .build();
            
            sizeRepository.save(size);
            return ResponseEntity.ok(toMap(size));
        } catch (Exception e) {
            return ResponseEntity.status(403).body(Map.of("detail", e.getMessage()));
        }
    }

    private Map<String, Object> toMap(Size size) {
        Map<String, Object> map = new HashMap<>();
        map.put("size_id", size.getSizeId());
        map.put("name", size.getName());
        map.put("measurements", size.getMeasurements());
        map.put("is_custom", size.getIsCustom());
        map.put("created_at", size.getCreatedAt().toString());
        return map;
    }
}
