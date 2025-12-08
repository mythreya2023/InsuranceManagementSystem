package com.Polizen.Dashboard.client;

import com.Polizen.Dashboard.config.FeignAuthConfig;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;

import java.util.List;

@FeignClient(name = "CLAIMS", contextId = "dashboardClaimEnumClient", 
configuration = FeignAuthConfig.class)
public interface ClaimEnumClient {

    @GetMapping("/enums/claim-statuses")
    List<String> getClaimStatuses();
}