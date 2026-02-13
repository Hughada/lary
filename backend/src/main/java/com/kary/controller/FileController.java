package com.kary.controller;

import com.kary.service.AuthService;
import com.kary.service.CloudinaryService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class FileController {

    private final CloudinaryService cloudinaryService;
    private final AuthService authService;

    @PostMapping("/upload")
    public ResponseEntity<?> uploadFile(
            @RequestParam("file") MultipartFile file,
            HttpServletRequest request) {
        try {
            // Validate file
            if (file.isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("detail", "Fichier vide"));
            }

            // Check file type
            String contentType = file.getContentType();
            if (contentType == null || !contentType.startsWith("image/")) {
                return ResponseEntity.badRequest().body(Map.of("detail", "Seules les images sont acceptées"));
            }

            // Check file size (max 10MB)
            if (file.getSize() > 10 * 1024 * 1024) {
                return ResponseEntity.badRequest().body(Map.of("detail", "Fichier trop volumineux (max 10MB)"));
            }

            // Upload to Cloudinary (or mock)
            String imageUrl = cloudinaryService.uploadImage(file);
            
            log.info("File uploaded successfully: {}", imageUrl);
            
            return ResponseEntity.ok(Map.of(
                "url", imageUrl,
                "filename", file.getOriginalFilename(),
                "size", file.getSize()
            ));
        } catch (Exception e) {
            log.error("Upload failed: {}", e.getMessage());
            return ResponseEntity.badRequest().body(Map.of("detail", "Upload échoué: " + e.getMessage()));
        }
    }

    @DeleteMapping("/upload")
    public ResponseEntity<?> deleteFile(@RequestParam String url, HttpServletRequest request) {
        try {
            authService.requireAdmin(request);
            
            String publicId = cloudinaryService.extractPublicId(url);
            if (publicId != null) {
                cloudinaryService.deleteImage(publicId);
            }
            
            return ResponseEntity.ok(Map.of("message", "Image supprimée"));
        } catch (Exception e) {
            return ResponseEntity.status(403).body(Map.of("detail", e.getMessage()));
        }
    }
}
