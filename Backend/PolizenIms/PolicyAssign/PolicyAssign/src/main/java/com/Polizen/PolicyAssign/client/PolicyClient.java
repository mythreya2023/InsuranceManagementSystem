package com.Polizen.PolicyAssign.client;

import com.Polizen.PolicyAssign.dto.PolicyDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.List;

@FeignClient(name = "POLICY", contextId = "policyAssignPolicyClient")
public interface PolicyClient {

    @GetMapping("/policies/{id}")
    PolicyDTO getPolicyById(@PathVariable Long id);

    @GetMapping("/policies/search")
    List<PolicyDTO> searchPoliciesByName(@RequestParam("searchPattern") String searchPattern);
}
