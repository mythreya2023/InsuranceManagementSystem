package com.Polizen.Claims.client;

import com.Polizen.Claims.dto.PolicyDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.List;

@FeignClient(name = "POLICY", contextId = "claimsPolicyClient")
public interface PolicyClient {

    @GetMapping("/policies/{id}")
    PolicyDTO getPolicyById(@PathVariable Long id);

    @GetMapping("/policies/search")
    List<PolicyDTO> searchPoliciesByName(@RequestParam String query);
}
