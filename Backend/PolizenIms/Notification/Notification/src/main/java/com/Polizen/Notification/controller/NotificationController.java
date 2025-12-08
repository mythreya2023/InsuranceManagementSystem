package com.Polizen.Notification.controller;

import com.Polizen.Notification.dto.NotificationDTO;
import com.Polizen.Notification.enums.NotificationType;
import com.Polizen.Notification.service.NotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/notifications")
//@CrossOrigin(origins = "http://localhost:5173")
public class NotificationController {

    @Autowired
    private NotificationService notificationService;

    @PostMapping("/create")
    public ResponseEntity<NotificationDTO> createNotification(@RequestBody NotificationDTO notificationDTO) {
        NotificationDTO created = notificationService.createNotification(notificationDTO);
        return ResponseEntity.ok(created);
    }

    @GetMapping
    public ResponseEntity<List<NotificationDTO>> getAllNotifications() {
        return ResponseEntity.ok(notificationService.getAllNotifications());
    }

    @GetMapping("/{id}")
    public ResponseEntity<NotificationDTO> getNotificationById(@PathVariable Long id) {
        NotificationDTO dto = notificationService.getNotificationById(id);
        return ResponseEntity.ok(dto);
    }

    @GetMapping("/fetch/{role}/{userId}")
    public ResponseEntity<Page<NotificationDTO>> getNotificationsForUser(
            @PathVariable String role,
            @PathVariable String userId,
            @RequestParam(defaultValue = "to") String tof,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "timeStamp") String sortBy,
            @RequestParam(defaultValue = "desc") String direction) {

        Sort sort = direction.equalsIgnoreCase("desc") ?
                Sort.by(sortBy).descending() :
                Sort.by(sortBy).ascending();

        Pageable pageable = PageRequest.of(page, size, sort);
        Page<NotificationDTO> notifications = null;
        if(tof.equals("to"))
            notifications = notificationService.getNotificationsForUser(userId, role, pageable);
        else
            notifications = notificationService.getNotificationsForAdmin(Long.parseLong(userId), pageable);

        return ResponseEntity.ok(notifications);
    }

    @GetMapping("/type/{type}")
    public ResponseEntity<Page<NotificationDTO>> getNotificationsByType(
            @PathVariable NotificationType type,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        Pageable pageable = PageRequest.of(page, size, Sort.by("timeStamp").descending());
        Page<NotificationDTO> notifications = notificationService.getNotificationsByType(String.valueOf(type), pageable);
        return ResponseEntity.ok(notifications);
    }

    @PutMapping("/seen/{id}")
    public ResponseEntity<NotificationDTO> markAsRead(@PathVariable Long id) {
        NotificationDTO updated = notificationService.markAsRead(id);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteNotification(@PathVariable Long id) {
        boolean deleted = notificationService.deleteNotification(id);
        return deleted ? ResponseEntity.ok("Notification deleted") : ResponseEntity.notFound().build();
    }

    @GetMapping("/unread-count/{userId}")
    public ResponseEntity<Long> getUnreadCount(@PathVariable String userId) {
        Long count = notificationService.getUnreadCount(userId);
        return ResponseEntity.ok(count);
    }


    @PatchMapping("/edit/{id}")
    public ResponseEntity<NotificationDTO> patchUser(
            @PathVariable Long id,
            @RequestBody Map<String, Object> updates) {
        NotificationDTO nUpdate = notificationService.patchNotification(id, updates);
        return ResponseEntity.ok(nUpdate);
    }
}
