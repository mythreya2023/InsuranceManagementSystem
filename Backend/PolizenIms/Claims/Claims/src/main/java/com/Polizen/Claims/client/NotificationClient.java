package com.Polizen.Claims.client;

import com.Polizen.Claims.dto.NotificationDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@FeignClient(name = "NOTIFICATION")
public interface NotificationClient {

    @PostMapping("/notifications/create")
    NotificationDTO createNotification(@RequestBody NotificationDTO notificationDTO);
}
