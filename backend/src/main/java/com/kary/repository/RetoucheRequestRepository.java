package com.kary.repository;

import com.kary.model.RetoucheRequest;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RetoucheRequestRepository extends MongoRepository<RetoucheRequest, String> {
    Optional<RetoucheRequest> findByRequestId(String requestId);
    List<RetoucheRequest> findByUserId(String userId);
    List<RetoucheRequest> findByStatus(String status);
    long countByStatus(String status);
}
