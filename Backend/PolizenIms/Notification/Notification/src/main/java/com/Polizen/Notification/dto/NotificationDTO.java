package com.Polizen.Notification.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class NotificationDTO {
    private Long id;
    private Long notifyFrom;
    private String notifyTo;
    private String type; // Changed from NotificationType enum to String - Notification service is authoritative
    private String message;
    private String link;
    private boolean isSeen;
    private LocalDateTime timeStamp;
}
