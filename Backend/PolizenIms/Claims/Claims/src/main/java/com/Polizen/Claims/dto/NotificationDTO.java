package com.Polizen.Claims.dto;

import com.Polizen.Claims.enums.NotificationType;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class NotificationDTO {
    private Long id;
    private Long notifyFrom;
    private String notifyTo;
    private NotificationType type;
    private String message;
    private String link;
    private boolean isSeen;
    private LocalDateTime timeStamp;
}

