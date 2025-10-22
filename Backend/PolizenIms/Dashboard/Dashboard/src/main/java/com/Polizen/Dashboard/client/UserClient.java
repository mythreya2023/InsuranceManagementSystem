package com.Polizen.Dashboard.client;

import com.Polizen.Dashboard.config.FeignAuthConfig;
import com.Polizen.Dashboard.dto.UserResponseDTO;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.List;

@FeignClient(name = "USERS",
contextId = "dashboardUserClient",
configuration = FeignAuthConfig.class)
public interface UserClient {


    @GetMapping("/users/{id}")
    UserResponseDTO getUserById(@PathVariable Long id);

    @GetMapping("/users")
    List<UserResponseDTO> getAllUsers();
}
