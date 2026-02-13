package com.kary.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
public class RootController {

    @GetMapping("/api")
    public Map<String, Object> root() {
        return Map.of(
            "message", "KARY API - Atelier de Couture Algérien",
            "version", "1.0.0",
            "status", "running",
            "tech", "Spring Boot + JPA + PostgreSQL"
        );
    }

    @GetMapping("/api/health")
    public Map<String, Object> health() {
        return Map.of(
            "status", "healthy",
            "service", "kary-backend"
        );
    }
}
