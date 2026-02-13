package com.kary.controller;

import com.kary.model.Category;
import com.kary.repository.CategoryRepository;
import com.kary.service.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/categories")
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

    @PostMapping
    public ResponseEntity<?> createCategory(@RequestBody Map<String, String> body, HttpServletRequest request) {
        try {
            authService.requireAdmin(request);
            
            Category category = Category.builder()
                    .categoryId("cat_" + UUID.randomUUID().toString().substring(0, 12))
                    .name(body.get("name"))
                    .slug(body.get("slug"))
                    .description(body.get("description"))
                    .build();
            
            categoryRepository.save(category);
            return ResponseEntity.ok(toMap(category));
        } catch (Exception e) {
            return ResponseEntity.status(403).body(Map.of("detail", e.getMessage()));
        }
    }

    private Map<String, Object> toMap(Category category) {
        Map<String, Object> map = new HashMap<>();
        map.put("category_id", category.getCategoryId());
        map.put("name", category.getName());
        map.put("slug", category.getSlug());
        map.put("description", category.getDescription());
        map.put("is_active", category.getIsActive());
        map.put("created_at", category.getCreatedAt().toString());
        return map;
    }
}
