package com.Polizen.PolicyAssign.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

import java.util.List;

@FeignClient(name = "POLICY", contextId = "policyAssignPolicyEnumClient")
public interface PolicyEnumClient {

    @GetMapping("/enums/policy-types")
    List<String> getPolicyTypes();

    @GetMapping("/enums/policy-statuses")
    List<String> getPolicyStatuses();

    @PostMapping("/enums/policy-types/validate")
    Boolean validatePolicyType(@RequestBody String type);

    @PostMapping("/enums/policy-statuses/validate")
    Boolean validatePolicyStatus(@RequestBody String status);
}
