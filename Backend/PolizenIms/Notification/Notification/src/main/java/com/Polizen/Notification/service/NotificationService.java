package com.Polizen.Notification.service;

import com.Polizen.Notification.dto.NotificationDTO;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.Map;

public interface NotificationService {
    NotificationDTO createNotification(NotificationDTO notificationDTO);
    NotificationDTO getNotificationById(Long id);
    List<NotificationDTO> getAllNotifications();
    Page<NotificationDTO> getNotificationsForUser(String userId, String role, Pageable pageable);
    Page<NotificationDTO> getNotificationsForAdmin(Long fromUserId, Pageable pageable);

    Page<NotificationDTO> getNotificationsByType(String type, Pageable pageable);  // Changed from enum to String
    NotificationDTO markAsRead(Long id);
    boolean deleteNotification(Long id);
    Long getUnreadCount(String userId);

    NotificationDTO patchNotification(Long id, Map<String, Object> updates);
}
