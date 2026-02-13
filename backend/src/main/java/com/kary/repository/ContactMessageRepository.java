package com.kary.repository;

import com.kary.entity.ContactMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ContactMessageRepository extends JpaRepository<ContactMessage, Long> {
    Optional<ContactMessage> findByMessageId(String messageId);
    List<ContactMessage> findByIsRead(Boolean isRead);
}
