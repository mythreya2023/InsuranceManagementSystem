package com.Polizen.Dashboard.client;

import com.Polizen.Dashboard.config.FeignAuthConfig;
import com.Polizen.Dashboard.dto.ClaimDTO;
import com.Polizen.Dashboard.dto.ClaimDisplayDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.List;
import java.util.Map;

@FeignClient(name = "CLAIMS", contextId = "dashboardClaimClient", path = "/claims",
configuration = FeignAuthConfig.class)
public interface ClaimClient {

    @GetMapping("")
    List<ClaimDTO> getAllClaims();

    @GetMapping("/role/{role}")
    Page<ClaimDisplayDTO> getAllClaimsByIDsAndStatus(
            @PathVariable String role,
            @RequestParam(defaultValue = "") String q,
            @RequestParam(required = false) Long pid,
            @RequestParam(defaultValue = "") String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "dateFilled") String sortBy,
            @RequestParam(defaultValue = "asc") String direction);

    @GetMapping("/metrics/agent/{agentId}/summary")
    Map<String, Object> getAgentSummary(@PathVariable Long agentId);

    @GetMapping("/metrics/customer/{customerId}/summary")
    Map<String, Object> getCustomerSummary(@PathVariable Long customerId);

    @GetMapping("/metrics/summary")
    Map<String, Object> getGlobalSummary();
}
