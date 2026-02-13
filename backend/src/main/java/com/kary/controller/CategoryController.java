package com.kary.controller;

import com.kary.dto.CategoryDTO;
import com.kary.entity.Category;
import com.kary.repository.CategoryRepository;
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
@RequestMapping("/api/categories")
@RequiredArgsConstructor
public class CategoryController {

    private final CategoryRepository categoryRepository;
    private final AuthService authService;

    @GetMapping
    public List<Map<String, Object>> getAllCategories() {
        return categoryRepository.findAll().stream()
                .map(this::toMap)
                .toList();
    }

    @GetMapping("/{categoryId}")
    public ResponseEntity<?> getCategory(@PathVariable String categoryId) {
        return categoryRepository.findByCategoryId(categoryId)
                .map(c -> ResponseEntity.ok(toMap(c)))
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<?> createCategory(@RequestBody CategoryDTO dto, HttpServletRequest request) {
        try {
            authService.requireAdmin(request);
            
            Category category = Category.builder()
                    .categoryId("cat_" + UUID.randomUUID().toString().substring(0, 12))
                    .name(dto.getName())
                    .description(dto.getDescription())
                    .image(dto.getImage())
                    .displayOrder(dto.getDisplayOrder() != null ? dto.getDisplayOrder() : 0)
                    .build();
            
            Category saved = categoryRepository.save(category);
            return ResponseEntity.ok(toMap(saved));
        } catch (Exception e) {
            return ResponseEntity.status(403).body(Map.of("detail", e.getMessage()));
        }
    }

    private Map<String, Object> toMap(Category category) {
        Map<String, Object> map = new HashMap<>();
        map.put("category_id", category.getCategoryId());
        map.put("name", category.getName());
        map.put("description", category.getDescription());
        map.put("image", category.getImage());
        map.put("display_order", category.getDisplayOrder());
        map.put("created_at", category.getCreatedAt().toString());
        return map;
    }
}
