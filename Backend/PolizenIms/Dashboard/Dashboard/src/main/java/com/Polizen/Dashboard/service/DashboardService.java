package com.Polizen.Dashboard.service;

import com.Polizen.Dashboard.dto.*;
import org.springframework.data.domain.Page;

public interface DashboardService {

    AdminAgentStatsDTO getAdminStats();

    AdminAgentStatsDTO getAgentStats(Long agentId);

    CustomerStatsDTO getCustomerStats(Long customerId);

    Page<CustomerItemDTO> getTopCustomers(Long agentId);

    Page<AgentItemDTO> getTopAgents();

    Page<RecentClaimItemDTO> getRecentClaims();

    Page<RecentClaimItemDTO> getRecentClaimsForAgent(Long agentId);
    Page<CustomerRecentClaimItemDTO> getRecentClaimsForCustomer(Long customerId);
} 