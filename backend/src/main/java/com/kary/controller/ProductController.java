package com.kary.controller;

import com.kary.dto.ProductDTO;
import com.kary.service.AuthService;
import com.kary.service.ProductService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;
    private final AuthService authService;

    @GetMapping
    public List<Map<String, Object>> getAllProducts(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) Boolean featured
    ) {
        return productService.getAllProducts(category, status, featured)
                .stream()
                .map(this::toMap)
                .toList();
    }

    @GetMapping("/{productId}")
    public ResponseEntity<?> getProduct(@PathVariable String productId) {
        return productService.getProductById(productId)
                .map(p -> ResponseEntity.ok(toMap(p)))
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<?> createProduct(@RequestBody ProductDTO dto, HttpServletRequest request) {
        try {
            authService.requireAdmin(request);
            ProductDTO created = productService.createProduct(dto);
            return ResponseEntity.ok(toMap(created));
        } catch (Exception e) {
            return ResponseEntity.status(403).body(Map.of("detail", e.getMessage()));
        }
    }

    @PutMapping("/{productId}")
    public ResponseEntity<?> updateProduct(@PathVariable String productId, @RequestBody ProductDTO dto, HttpServletRequest request) {
        try {
            authService.requireAdmin(request);
            return productService.updateProduct(productId, dto)
                    .map(p -> ResponseEntity.ok(toMap(p)))
                    .orElse(ResponseEntity.notFound().build());
        } catch (Exception e) {
            return ResponseEntity.status(403).body(Map.of("detail", e.getMessage()));
        }
    }

    @DeleteMapping("/{productId}")
    public ResponseEntity<?> deleteProduct(@PathVariable String productId, HttpServletRequest request) {
        try {
            authService.requireAdmin(request);
            if (productService.deleteProduct(productId)) {
                return ResponseEntity.ok(Map.of("message", "Produit supprimé"));
            }
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            return ResponseEntity.status(403).body(Map.of("detail", e.getMessage()));
        }
    }

    private Map<String, Object> toMap(ProductDTO dto) {
        Map<String, Object> map = new HashMap<>();
        map.put("product_id", dto.getProductId());
        map.put("name", dto.getName());
        map.put("description", dto.getDescription());
        map.put("category_id", dto.getCategoryId());
        map.put("price", dto.getPrice());
        map.put("images", dto.getImages());
        map.put("colors", dto.getColors());
        map.put("sizes_available", dto.getSizesAvailable());
        map.put("stock", dto.getStock());
        map.put("status", dto.getStatus());
        map.put("is_custom", dto.getIsCustom());
        map.put("featured", dto.getFeatured());
        map.put("created_at", dto.getCreatedAt());
        map.put("updated_at", dto.getUpdatedAt());
        return map;
    }
}
