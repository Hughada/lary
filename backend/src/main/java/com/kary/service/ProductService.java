package com.kary.service;

import com.kary.dto.ProductDTO;
import com.kary.entity.Product;
import com.kary.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;

    public List<ProductDTO> getAllProducts(String category, String status, Boolean featured) {
        List<Product> products;
        
        if (category != null && !category.isEmpty()) {
            products = productRepository.findByCategoryId(category);
        } else if (status != null && !status.isEmpty()) {
            products = productRepository.findByStatus(status);
        } else if (featured != null) {
            products = productRepository.findByFeatured(featured);
        } else {
            products = productRepository.findAll();
        }
        
        return products.stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public Optional<ProductDTO> getProductById(String productId) {
        return productRepository.findByProductId(productId)
                .map(this::toDTO);
    }

    @Transactional
    public ProductDTO createProduct(ProductDTO dto) {
        Product product = Product.builder()
                .productId("prod_" + UUID.randomUUID().toString().substring(0, 12))
                .name(dto.getName())
                .description(dto.getDescription())
                .categoryId(dto.getCategoryId())
                .price(dto.getPrice())
                .images(dto.getImages() != null ? dto.getImages() : List.of())
                .colors(dto.getColors() != null ? dto.getColors() : List.of())
                .sizesAvailable(dto.getSizesAvailable() != null ? dto.getSizesAvailable() : List.of())
                .stock(dto.getStock() != null ? dto.getStock() : 0)
                .status(dto.getStatus() != null ? dto.getStatus() : "disponible")
                .isCustom(dto.getIsCustom() != null ? dto.getIsCustom() : false)
                .featured(dto.getFeatured() != null ? dto.getFeatured() : false)
                .build();
        
        Product saved = productRepository.save(product);
        return toDTO(saved);
    }

    @Transactional
    public Optional<ProductDTO> updateProduct(String productId, ProductDTO dto) {
        return productRepository.findByProductId(productId)
                .map(product -> {
                    if (dto.getName() != null) product.setName(dto.getName());
                    if (dto.getDescription() != null) product.setDescription(dto.getDescription());
                    if (dto.getCategoryId() != null) product.setCategoryId(dto.getCategoryId());
                    if (dto.getPrice() != null) product.setPrice(dto.getPrice());
                    if (dto.getImages() != null) product.setImages(dto.getImages());
                    if (dto.getColors() != null) product.setColors(dto.getColors());
                    if (dto.getSizesAvailable() != null) product.setSizesAvailable(dto.getSizesAvailable());
                    if (dto.getStock() != null) product.setStock(dto.getStock());
                    if (dto.getStatus() != null) product.setStatus(dto.getStatus());
                    if (dto.getIsCustom() != null) product.setIsCustom(dto.getIsCustom());
                    if (dto.getFeatured() != null) product.setFeatured(dto.getFeatured());
                    product.setUpdatedAt(Instant.now());
                    
                    return toDTO(productRepository.save(product));
                });
    }

    @Transactional
    public boolean deleteProduct(String productId) {
        Optional<Product> product = productRepository.findByProductId(productId);
        if (product.isPresent()) {
            productRepository.delete(product.get());
            return true;
        }
        return false;
    }

    public List<ProductDTO> getLowStockProducts(int threshold) {
        return productRepository.findByStockLessThanEqual(threshold)
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public void updateStock(String productId, int quantity) {
        productRepository.findByProductId(productId)
                .ifPresent(product -> {
                    product.setStock(product.getStock() - quantity);
                    productRepository.save(product);
                });
    }

    private ProductDTO toDTO(Product product) {
        return ProductDTO.builder()
                .productId(product.getProductId())
                .name(product.getName())
                .description(product.getDescription())
                .categoryId(product.getCategoryId())
                .price(product.getPrice())
                .images(product.getImages())
                .colors(product.getColors())
                .sizesAvailable(product.getSizesAvailable())
                .stock(product.getStock())
                .status(product.getStatus())
                .isCustom(product.getIsCustom())
                .featured(product.getFeatured())
                .createdAt(product.getCreatedAt().toString())
                .updatedAt(product.getUpdatedAt().toString())
                .build();
    }
}
