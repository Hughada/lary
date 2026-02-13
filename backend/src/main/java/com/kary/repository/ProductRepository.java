package com.kary.repository;

import com.kary.model.Product;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProductRepository extends MongoRepository<Product, String> {
    Optional<Product> findByProductId(String productId);
    List<Product> findByCategoryId(String categoryId);
    List<Product> findByStatus(String status);
    List<Product> findByFeatured(Boolean featured);
    List<Product> findByStockLessThanEqual(Integer stock);
    void deleteByProductId(String productId);
}
