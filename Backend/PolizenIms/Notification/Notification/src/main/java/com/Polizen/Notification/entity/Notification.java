package com.Polizen.Notification.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "notifications")
public class Notification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "notify_from", nullable = false)
    private Long notifyFrom;

    private String notifyTo;

    // Changed from NotificationType enum to String - Notification service is authoritative
    private String type;

    private String message;
    private String link;
    private boolean isSeen;

    private LocalDateTime timeStamp;

    public void setNotifyTo(String to) {
        if(to.equals("ALL") || to.equals("AGENTS") || to.equals("CUSTOMERS") || isNumeric(to)) {
            this.notifyTo = to;
        }
        else {
            throw new IllegalArgumentException("Invalid notifyTo value");
        }
    }

    public static boolean isNumeric(String str) {
        try {
            Double.parseDouble(str);
            return true;
        } catch (NumberFormatException e) {
            return false;
        }
    }
}
