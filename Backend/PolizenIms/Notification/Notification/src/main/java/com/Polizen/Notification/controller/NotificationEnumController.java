package com.Polizen.Notification.controller;

import com.Polizen.Notification.enums.NotificationType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Arrays;
import java.util.List;

@RestController
@RequestMapping("/enums")
//@CrossOrigin(origins = "http://localhost:5173")
public class NotificationEnumController {

    @GetMapping("/notification-types")
    public ResponseEntity<List<NotificationType>> getNotificationTypes() {
        return ResponseEntity.ok(Arrays.asList(NotificationType.values()));
    }

    @PostMapping("/notification-types/validate")
    public ResponseEntity<Boolean> validateNotificationType(@RequestBody String type) {
        try {
            NotificationType.valueOf(type.toUpperCase());
            return ResponseEntity.ok(true);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.ok(false);
        }
    }
}
