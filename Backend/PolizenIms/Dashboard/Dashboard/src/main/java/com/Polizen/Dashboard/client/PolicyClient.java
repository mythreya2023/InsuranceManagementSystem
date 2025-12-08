package com.Polizen.Dashboard.client;

import com.Polizen.Dashboard.config.FeignAuthConfig;
import com.Polizen.Dashboard.dto.PolicyDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.List;
import java.util.Map;

@FeignClient(name = "POLICY", contextId = "dashboardPolicyClient",
configuration = FeignAuthConfig.class)
public interface PolicyClient {

    @GetMapping("/policies/{id}")
    PolicyDTO getPolicyById(@PathVariable Long id);

    @GetMapping("/policies/search")
    List<PolicyDTO> searchPoliciesByName(@RequestParam("query") String searchPattern);

    @GetMapping("/policies/metrics/admin")
    Map<String, Object> getAdminMetrics();
}
