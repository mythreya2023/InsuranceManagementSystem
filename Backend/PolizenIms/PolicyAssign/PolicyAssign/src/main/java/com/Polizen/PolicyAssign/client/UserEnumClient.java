package com.Polizen.PolicyAssign.client;

import com.Polizen.PolicyAssign.enums.UserRole;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

import java.util.List;

@FeignClient(name = "USERS", contextId = "policyAssignUserEnumClient")
public interface UserEnumClient {

    @GetMapping("/enums/user-roles")
    List<UserRole> getUserRoles();

    @PostMapping("/enums/user-roles/validate")
    Boolean validateUserRole(@RequestBody String role);
}
