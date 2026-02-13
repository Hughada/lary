package com.kary.controller;

import com.kary.dto.SizeDTO;
import com.kary.entity.Size;
import com.kary.repository.SizeRepository;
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
@RequestMapping("/api/sizes")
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
    public ResponseEntity<?> createSize(@RequestBody SizeDTO dto, HttpServletRequest request) {
        try {
            authService.requireAdmin(request);
            
            Size size = Size.builder()
                    .sizeId("size_" + UUID.randomUUID().toString().substring(0, 12))
                    .name(dto.getName())
                    .description(dto.getDescription())
                    .displayOrder(dto.getDisplayOrder() != null ? dto.getDisplayOrder() : 0)
                    .build();
            
            Size saved = sizeRepository.save(size);
            return ResponseEntity.ok(toMap(saved));
        } catch (Exception e) {
            return ResponseEntity.status(403).body(Map.of("detail", e.getMessage()));
        }
    }

    private Map<String, Object> toMap(Size size) {
        Map<String, Object> map = new HashMap<>();
        map.put("size_id", size.getSizeId());
        map.put("name", size.getName());
        map.put("description", size.getDescription());
        map.put("display_order", size.getDisplayOrder());
        map.put("created_at", size.getCreatedAt().toString());
        return map;
    }
}
