package com.Polizen.Dashboard.client;

import com.Polizen.Dashboard.config.FeignAuthConfig;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;

import java.util.List;

@FeignClient(name = "POLICY", contextId = "dashboardPolicyEnumClient", 
configuration = FeignAuthConfig.class)
public interface PolicyEnumClient {

    @GetMapping("/enums/policy-types")
    List<String> getPolicyTypes();

    @GetMapping("/enums/policy-statuses")
    List<String> getPolicyStatuses();
}