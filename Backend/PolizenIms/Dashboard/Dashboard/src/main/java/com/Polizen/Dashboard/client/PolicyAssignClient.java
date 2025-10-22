package com.Polizen.Dashboard.client;

import com.Polizen.Dashboard.config.FeignAuthConfig;
import com.Polizen.Dashboard.dto.PolicyDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.List;

@FeignClient(name = "POLICYASSIGN", contextId = "dashboardPolicyAssignClient",
path = "/policyassign", configuration = FeignAuthConfig.class)
public interface PolicyAssignClient {

    @GetMapping("/policies/{customerId}")
    Page<PolicyDTO> getPoliciesAssignedToCustomer(
            @PathVariable Long customerId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size);

    @GetMapping("/metrics/agent/{agentId}/customers")
    Page<Object[]> getTopCustomersForAgent(
            @PathVariable Long agentId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "5") int size);

    @GetMapping("/metrics/agents/top")
    Page<Object[]> getTopAgents(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size);

    @GetMapping("/stats/admin")
    List<Object[]> getAdminStatistics();


    @GetMapping("/stats/agent/{agentId}")
    List<Object[]> getAgentStatistics(@PathVariable Long agentId);


    @GetMapping("/stats/customer/{customerId}")
    List<Object[]> getCustomerStatistics(@PathVariable Long customerId);


    @GetMapping("/metrics/active-policies/customer/{customerId}")
    Long getActivePoliciesCount(@PathVariable Long customerId);
}
