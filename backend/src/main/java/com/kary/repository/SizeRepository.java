package com.kary.repository;

import com.kary.model.Size;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface SizeRepository extends MongoRepository<Size, String> {
    Optional<Size> findBySizeId(String sizeId);
}
