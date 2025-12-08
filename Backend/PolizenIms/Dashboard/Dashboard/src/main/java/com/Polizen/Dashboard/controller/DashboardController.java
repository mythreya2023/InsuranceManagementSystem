package com.Polizen.Dashboard.controller;

import com.Polizen.Dashboard.client.ClaimClient;
import com.Polizen.Dashboard.client.PolicyClient;
import com.Polizen.Dashboard.client.UserClient;
import com.Polizen.Dashboard.dto.*;
import com.Polizen.Dashboard.service.DashboardService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/dashboard")
public class DashboardController {

    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping("/adminStats")
    public ResponseEntity<AdminAgentStatsDTO> getAdminStats() {
        return ResponseEntity.ok(dashboardService.getAdminStats());
    }

    @GetMapping("/agentStats/{agentId}")
    public ResponseEntity<AdminAgentStatsDTO> getAgentStats(@PathVariable Long agentId) {
        return ResponseEntity.ok(dashboardService.getAgentStats(agentId));
    }

    @GetMapping("/customerStats/{customerId}")
    public ResponseEntity<CustomerStatsDTO> getCustomerStats(@PathVariable Long customerId) {
        return ResponseEntity.ok(dashboardService.getCustomerStats(customerId));
    }

    @GetMapping("/agent/{agentId}/customers")
    public ResponseEntity<Page<CustomerItemDTO>> getTopCustomers(@PathVariable Long agentId) {
        return ResponseEntity.ok(dashboardService.getTopCustomers(agentId));
    }

    @GetMapping("/admin/agents")
    public ResponseEntity<Page<AgentItemDTO>> getTopAgents() {
        return ResponseEntity.ok(dashboardService.getTopAgents());
    }
    //
    @GetMapping("/admin/recentClaims")
    public ResponseEntity<Page<RecentClaimItemDTO>> getRecentClaims() {
        return ResponseEntity.ok(dashboardService.getRecentClaims());
    }
    //
    @GetMapping("/agent/{agentId}/recentClaims")
    public ResponseEntity<Page<RecentClaimItemDTO>> getRecentClaimsForAgent(@PathVariable Long agentId) {
        return ResponseEntity.ok(dashboardService.getRecentClaimsForAgent(agentId));
    }
    //
    @GetMapping("/customer/{customerId}/recentClaims")
    public ResponseEntity<Page<CustomerRecentClaimItemDTO>> getRecentClaimsForCustomer(@PathVariable Long customerId) {
        return ResponseEntity.ok(dashboardService.getRecentClaimsForCustomer(customerId));
    }

}
