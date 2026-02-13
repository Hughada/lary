package com.kary.repository;

import com.kary.model.ContactMessage;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ContactMessageRepository extends MongoRepository<ContactMessage, String> {
    Optional<ContactMessage> findByMessageId(String messageId);
    long countByIsRead(Boolean isRead);
}
