package com.Polizen.PolicyAssign.client;

import com.Polizen.PolicyAssign.dto.UserResponseDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "USERS", contextId = "policyAssignUserClient")
public interface UserClient {

    @GetMapping("/users/{id}")
    UserResponseDTO getUserById(@PathVariable Long id);
}
