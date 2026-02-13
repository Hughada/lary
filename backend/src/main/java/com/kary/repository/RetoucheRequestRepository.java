package com.kary.repository;

import com.kary.entity.RetoucheRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RetoucheRequestRepository extends JpaRepository<RetoucheRequest, Long> {
    Optional<RetoucheRequest> findByRequestId(String requestId);
    List<RetoucheRequest> findByUserId(String userId);
    List<RetoucheRequest> findByStatus(String status);
}
