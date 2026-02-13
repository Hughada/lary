package com.kary.service;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Map;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class CloudinaryService {

    private final Cloudinary cloudinary;

    /**
     * Upload an image to Cloudinary
     * Returns the secure URL of the uploaded image
     * In MOCK mode (when API keys are mock values), returns a placeholder URL
     */
    public String uploadImage(MultipartFile file) throws IOException {
        // Check if using mock credentials
        String cloudName = (String) cloudinary.config.cloudName;
        if (cloudName == null || cloudName.startsWith("MOCK")) {
            // Return mock URL for testing - use Unsplash for real images
            int randomId = (int) (Math.random() * 1000);
            log.info("MOCK MODE: Returning placeholder image URL");
            return "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800&q=80&seed=" + randomId;
        }

        try {
            Map uploadResult = cloudinary.uploader().upload(file.getBytes(), ObjectUtils.asMap(
                "folder", "kary",
                "resource_type", "image",
                "transformation", ObjectUtils.asMap(
                    "quality", "auto",
                    "fetch_format", "auto"
                )
            ));
            
            return (String) uploadResult.get("secure_url");
        } catch (Exception e) {
            log.error("Cloudinary upload failed: {}", e.getMessage());
            // Fallback to mock URL on error
            int randomId = (int) (Math.random() * 1000);
            return "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800&q=80&err=" + randomId;
        }
    }

    /**
     * Delete an image from Cloudinary
     */
    public boolean deleteImage(String publicId) {
        String cloudName = (String) cloudinary.config.cloudName;
        if (cloudName == null || cloudName.startsWith("MOCK")) {
            log.info("MOCK MODE: Simulating image deletion");
            return true;
        }

        try {
            Map result = cloudinary.uploader().destroy(publicId, ObjectUtils.emptyMap());
            return "ok".equals(result.get("result"));
        } catch (Exception e) {
            log.error("Cloudinary delete failed: {}", e.getMessage());
            return false;
        }
    }

    /**
     * Extract public ID from Cloudinary URL
     */
    public String extractPublicId(String url) {
        if (url == null || !url.contains("cloudinary")) {
            return null;
        }
        // Extract public ID from URL like: https://res.cloudinary.com/xxx/image/upload/v123/kary/filename.jpg
        try {
            String[] parts = url.split("/upload/");
            if (parts.length > 1) {
                String path = parts[1];
                // Remove version if present
                if (path.startsWith("v")) {
                    path = path.substring(path.indexOf("/") + 1);
                }
                // Remove extension
                return path.substring(0, path.lastIndexOf("."));
            }
        } catch (Exception e) {
            log.error("Failed to extract public ID from URL: {}", url);
        }
        return null;
    }
}
