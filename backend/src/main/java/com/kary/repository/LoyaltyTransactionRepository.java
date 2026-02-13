package com.kary.repository;

import com.kary.model.LoyaltyTransaction;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface LoyaltyTransactionRepository extends MongoRepository<LoyaltyTransaction, String> {
    List<LoyaltyTransaction> findByUserIdOrderByCreatedAtDesc(String userId);
    Optional<LoyaltyTransaction> findByOrderIdAndType(String orderId, String type);
}
