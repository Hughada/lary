package com.kary.controller;

import com.kary.service.SeedService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class SeedController {

    private final SeedService seedService;

    @PostMapping("/seed")
    public ResponseEntity<?> seedDatabase() {
        try {
            seedService.seedDatabase();
            return ResponseEntity.ok(Map.of(
                "message", "Base de données initialisée avec succès",
                "status", "success"
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of(
                "detail", "Erreur lors de l'initialisation: " + e.getMessage()
            ));
        }
    }
}
