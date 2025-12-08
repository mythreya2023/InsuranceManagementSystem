package com.Polizen.Claims.config;

import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.io.File;

@Component
public class UploadDirInitializer {

    @Value("${claims.supporting-docs-dir:uploads/supportingDocs}")
    private String uploadDir;

    @PostConstruct
    public void ensureUploadDirExists() {
        try {
            File dir = new File(uploadDir);
            if (!dir.exists()) {
                boolean created = dir.mkdirs();
                if (!created) {
                    System.err.println("Failed to create upload directory: " + dir.getAbsolutePath());
                }
            }
        } catch (Exception ex) {
            System.err.println("Error ensuring upload directory exists: " + ex.getMessage());
        }
    }
} 