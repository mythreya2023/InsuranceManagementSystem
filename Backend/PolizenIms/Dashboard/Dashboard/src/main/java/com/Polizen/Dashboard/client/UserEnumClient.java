package com.Polizen.Dashboard.client;

import com.Polizen.Dashboard.config.FeignAuthConfig;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;

import java.util.List;

@FeignClient(name = "USERS", contextId = "dashboardUserEnumClient", 
configuration = FeignAuthConfig.class)
public interface UserEnumClient {

    @GetMapping("/enums/user-roles")
    List<String> getUserRoles();
}