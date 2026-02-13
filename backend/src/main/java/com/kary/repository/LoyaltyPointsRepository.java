package com.kary.repository;

import com.kary.model.LoyaltyPoints;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface LoyaltyPointsRepository extends MongoRepository<LoyaltyPoints, String> {
    Optional<LoyaltyPoints> findByUserId(String userId);
}
