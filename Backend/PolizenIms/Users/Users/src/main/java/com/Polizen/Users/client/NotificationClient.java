package com.Polizen.Users.client;

import com.Polizen.Users.dto.NotificationDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@FeignClient(name = "NOTIFICATION")
public interface NotificationClient {

    @PostMapping("/notifications/create")
    NotificationDTO createNotification(@RequestBody NotificationDTO notificationDTO);
}
