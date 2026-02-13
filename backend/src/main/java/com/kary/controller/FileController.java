package com.kary.controller;

import com.kary.service.FileUploadService;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.util.Map;

@RestController
@RequiredArgsConstructor
public class FileController {

    private final FileUploadService fileUploadService;

    @PostMapping("/upload")
    public ResponseEntity<?> uploadFile(@RequestParam("file") MultipartFile file) {
        try {
            String fileUrl = fileUploadService.uploadFile(file);
            return ResponseEntity.ok(Map.of("file_url", fileUrl));
        } catch (IOException e) {
            return ResponseEntity.badRequest().body(Map.of("detail", "Upload failed"));
        }
    }

    @GetMapping("/uploads/{filename}")
    public ResponseEntity<Resource> getUploadedFile(@PathVariable String filename) {
        try {
            byte[] data = fileUploadService.getFile(filename);
            ByteArrayResource resource = new ByteArrayResource(data);
            
            String contentType = Files.probeContentType(Paths.get(fileUploadService.getUploadDir(), filename));
            if (contentType == null) {
                contentType = "application/octet-stream";
            }
            
            return ResponseEntity.ok()
                    .contentType(MediaType.parseMediaType(contentType))
                    .body(resource);
        } catch (IOException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/invoices/{filename}")
    public ResponseEntity<Resource> getInvoice(@PathVariable String filename) {
        try {
            byte[] data = Files.readAllBytes(Paths.get("invoices", filename));
            ByteArrayResource resource = new ByteArrayResource(data);
            
            return ResponseEntity.ok()
                    .contentType(MediaType.APPLICATION_PDF)
                    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
                    .body(resource);
        } catch (IOException e) {
            return ResponseEntity.notFound().build();
        }
    }
}
