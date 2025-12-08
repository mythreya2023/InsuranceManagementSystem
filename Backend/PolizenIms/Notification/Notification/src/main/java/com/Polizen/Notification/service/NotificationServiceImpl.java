package com.Polizen.Notification.service;

import com.Polizen.Notification.dto.NotificationDTO;
import com.Polizen.Notification.entity.Notification;
import com.Polizen.Notification.enums.NotificationType;
import com.Polizen.Notification.repository.NotificationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class NotificationServiceImpl implements NotificationService {

    @Autowired
    private NotificationRepository notificationRepository;

    private NotificationDTO convertToDTO(Notification notification) {
        NotificationDTO dto = new NotificationDTO();
        dto.setId(notification.getId());
        dto.setNotifyFrom(notification.getNotifyFrom());
        dto.setNotifyTo(notification.getNotifyTo());
        dto.setType(notification.getType());
        dto.setMessage(notification.getMessage());
        dto.setLink(notification.getLink());
        dto.setSeen(notification.isSeen());
        dto.setTimeStamp(notification.getTimeStamp());
        return dto;
    }

    private Notification convertToEntity(NotificationDTO dto) {
        Notification notification = new Notification();
        notification.setId(dto.getId());
        notification.setNotifyFrom(dto.getNotifyFrom());
        notification.setNotifyTo(dto.getNotifyTo());
        notification.setType(dto.getType());
        notification.setMessage(dto.getMessage());
        notification.setLink(dto.getLink());
        notification.setSeen(dto.isSeen());
        notification.setTimeStamp(dto.getTimeStamp());
        return notification;
    }

    @Override
    public NotificationDTO createNotification(NotificationDTO notificationDTO) {
        // Validate notification type using authoritative enum values
        if (notificationDTO.getType() != null && isValidNotificationType(notificationDTO.getType())) {
            throw new RuntimeException("Invalid notification type: " + notificationDTO.getType());
        }

        notificationDTO.setTimeStamp(LocalDateTime.now());
        notificationDTO.setSeen(false);

        Notification notification = convertToEntity(notificationDTO);
        Notification savedNotification = notificationRepository.save(notification);
        return convertToDTO(savedNotification);
    }

    @Override
    public NotificationDTO getNotificationById(Long id) {
        Notification notification = notificationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Notification not found with id: " + id));
        return convertToDTO(notification);
    }

    @Override
    public List<NotificationDTO> getAllNotifications() {
        return notificationRepository.findAll().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public Page<NotificationDTO> getNotificationsForUser(String userId, String role, Pageable pageable) {
        Page<Notification> notificationPage = notificationRepository.findNotificationsForUser(userId, role, pageable);
        return notificationPage.map(this::convertToDTO);
    }

    @Override
    public Page<NotificationDTO> getNotificationsForAdmin(Long fromUserId, Pageable pageable) {
        Page<Notification> notificationPage = notificationRepository.findByNotifyFromOrNotifyTo(fromUserId, fromUserId.toString(), pageable);
        return notificationPage.map(this::convertToDTO);
    }

    @Override
    public Page<NotificationDTO> getNotificationsByType(String type, Pageable pageable) {
        // Validate notification type using authoritative enum values
        if (isValidNotificationType(type)) {
            throw new RuntimeException("Invalid notification type: " + type);
        }

        Page<Notification> notificationPage = notificationRepository.findByTypeOrderByTimeStampDesc(NotificationType.valueOf(type), pageable);
        return notificationPage.map(this::convertToDTO);
    }

    @Override
    public NotificationDTO markAsRead(Long id) {
        Notification notification = notificationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Notification not found with id: " + id));

        notification.setSeen(true);
        Notification updatedNotification = notificationRepository.save(notification);
        return convertToDTO(updatedNotification);
    }

    @Override
    public boolean deleteNotification(Long id) {
        if (notificationRepository.existsById(id)) {
            notificationRepository.deleteById(id);
            return true;
        }
        return false;
    }

    @Override
    public Long getUnreadCount(String userId) {
        return notificationRepository.countByNotifyToAndIsSeenFalse(userId);
    }

    // Internal validation method for authoritative enum values
    private boolean isValidNotificationType(String type) {
        return type == null || (!type.equals("INFO") && !type.equals("WARNING") &&
                !type.equals("SUCCESS") && !type.equals("ERROR") &&
                !type.equals("CLAIM") && !type.equals("POLICY") &&
                !type.equals("PAYMENT"));
    }

    @Override
    public NotificationDTO patchNotification(Long id, Map<String, Object> updates) {
        Notification notification = notificationRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Notification not found with id: " + id));

        updates.forEach((key, value) -> {
            switch (key) {
                case "notifyTo":
                    notification.setNotifyTo((String) value);
                    break;
                case "type":
                    notification.setType(value.toString());
                    break;
                case "message":
                    notification.setMessage((String) value);
                    break;
                case "link":
                    notification.setLink((String) value);
                    break;
                case "seen":
                    notification.setSeen(false);
                    break;
                case "timeStamp":
                    notification.setTimeStamp(LocalDateTime.now());
                    break;
                default:
                    throw new IllegalArgumentException("Invalid field: " + key);
            }
        });

        Notification updatedNotification = notificationRepository.save(notification);
        return convertToDTO(updatedNotification);
    }
}
