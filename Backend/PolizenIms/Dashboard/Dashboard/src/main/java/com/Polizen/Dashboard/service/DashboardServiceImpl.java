package com.Polizen.Dashboard.service;

import com.Polizen.Dashboard.client.ClaimClient;
import com.Polizen.Dashboard.client.PolicyAssignClient;
import com.Polizen.Dashboard.client.PolicyClient;
import com.Polizen.Dashboard.client.UserClient;
import com.Polizen.Dashboard.dto.*;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.util.Collections;
import java.util.List;
import java.util.Map;

@Service
public class DashboardServiceImpl implements DashboardService {

    @Autowired
    private final ClaimClient claimClient;

    @Autowired
    private final PolicyAssignClient policyAssignClient;

    @Autowired
    private final UserClient userClient;

    @Autowired
    private final PolicyClient policyClient;


    public DashboardServiceImpl(ClaimClient claimClient, PolicyAssignClient policyAssignClient, UserClient userClient, PolicyClient policyClient) {
        this.policyClient = policyClient;
        this.userClient = userClient;
        this.policyAssignClient = policyAssignClient;
        this.claimClient = claimClient;
    }

    private Long numberToLong(Object o){ return (o instanceof Number n)? n.longValue():0L; }
    private Double numberToDouble(Object o){ return (o instanceof Number n)? n.doubleValue():0.0; }

    @Override
    public AdminAgentStatsDTO getAdminStats() {
        List<Object[]> adminStatsList = policyAssignClient.getAdminStatistics();
        Object[] stats = (adminStatsList != null && !adminStatsList.isEmpty()) ? adminStatsList.getFirst() : new Object[6];

        // Mapping per PolicyAssignServiceImpl#getAdminStats row:
        // row[0]=amountPaid, row[1]=avgAgentRating, row[2]=totalCoverage, row[3]=totalPremium, row[4]=avgPremium, row[5]=avgCoverage
        Double totalPremium = numberToDouble(stats.length>3?stats[3]:0);
        Double totalCoverage = numberToDouble(stats.length>2?stats[2]:0);
        Double averagePremium = numberToDouble(stats.length>4?stats[4]:0);
        Double averageCoverage = numberToDouble(stats.length>5?stats[5]:0);
        Double avgAgentRating = numberToDouble(stats.length>1?stats[1]:0);

        // User counts from Users service
        List<UserResponseDTO> allUsers = userClient.getAllUsers();
        long totalCustomers = allUsers.stream().filter(u -> "CUSTOMER".equals(u.getRole())).count();
        long activeCustomers = allUsers.stream().filter(u -> "CUSTOMER".equals(u.getRole()) && u.isStatus()).count();
        long totalAgents = allUsers.stream().filter(u -> "AGENT".equals(u.getRole())).count();
        long activeAgents = allUsers.stream().filter(u -> "AGENT".equals(u.getRole()) && u.isStatus()).count();

        Map<String, Object> policySummary = policyClient.getAdminMetrics();
        Long totalPolicies = numberToLong(policySummary.get("totalPolicies"));
        Long activePolicies = numberToLong(policySummary.get("activePolicies"));

        Map<String, Object> claimSummary = claimClient.getGlobalSummary();
        Long totalClaims = numberToLong(claimSummary.get("totalClaims"));
        Long approvedClaims = numberToLong(claimSummary.get("approvedClaims"));
        Long pendingClaims = numberToLong(claimSummary.get("pendingClaims"));
        Double totalClaimValue = numberToDouble(claimSummary.get("totalClaimAmount"));
        Double totalApprovedClaimValue = numberToDouble(claimSummary.get("approvedAmount"));

        return new AdminAgentStatsDTO(totalCustomers, activeCustomers, totalAgents, activeAgents,
                totalPolicies, activePolicies, numberToLong(totalPremium), numberToLong(totalCoverage), numberToLong(averagePremium), numberToLong(averageCoverage),
                totalClaims, approvedClaims, pendingClaims, numberToLong(totalClaimValue), numberToLong(totalApprovedClaimValue), Float.parseFloat(String.format("%.2f", Float.valueOf(String.valueOf(avgAgentRating)))));
    }


    @Override
    public AdminAgentStatsDTO getAgentStats(Long agentId) {
        List<Object[]> agentStatsList = policyAssignClient.getAgentStatistics(agentId);
        Object[] stats = (agentStatsList != null && !agentStatsList.isEmpty()) ? agentStatsList.getFirst() : new Object[7];
        Long totalCustomers = numberToLong(stats.length>0?stats[0]:0);
        Double totalPremium = numberToDouble(stats.length>4?stats[4]:0);
        Double totalCoverage = numberToDouble(stats.length>3?stats[3]:0);
        Double averagePremium = numberToDouble(stats.length>5?stats[5]:0);
        Double averageCoverage = numberToDouble(stats.length>6?stats[6]:0);
        Double avgAgentRating = numberToDouble(stats.length>2?stats[2]:0);

        // For agent view, we can get active customers from Users service if needed
        // For now, using the totalCustomers from PolicyAssign stats
        Long activeCustomers = totalCustomers; // Assuming all customers assigned to agent are active
        Long totalAgents = 0L; // not relevant for agent view
        Long activeAgents = 0L;

        Map<String, Object> policySummary = policyClient.getAdminMetrics();
        Long totalPolicies = numberToLong(policySummary.get("totalPolicies"));
        Long activePolicies = numberToLong(policySummary.get("activePolicies"));

        Map<String, Object> claimSummary = claimClient.getAgentSummary(agentId);
        Long totalClaims = numberToLong(claimSummary.get("totalClaims"));
        Long approvedClaims = numberToLong(claimSummary.get("approvedClaims"));
        Long pendingClaims = numberToLong(claimSummary.get("pendingClaims"));
        Double totalClaimValue = numberToDouble(claimSummary.get("totalClaimAmount"));
        Double totalApprovedClaimValue = numberToDouble(claimSummary.get("approvedAmount"));

        return new AdminAgentStatsDTO(totalCustomers, activeCustomers, totalAgents, activeAgents,
                totalPolicies, activePolicies, numberToLong(totalPremium), numberToLong(totalCoverage), numberToLong(averagePremium), numberToLong(averageCoverage),
                totalClaims, approvedClaims, pendingClaims, numberToLong(totalClaimValue), numberToLong(totalApprovedClaimValue), Float.parseFloat(String.format("%.2f", Float.valueOf(String.valueOf(avgAgentRating)))));
    }

    @Override
    public CustomerStatsDTO getCustomerStats(Long customerId) {
        List<Object[]> customerStatsList = policyAssignClient.getCustomerStatistics(customerId);
        Object[] stats = (customerStatsList != null && !customerStatsList.isEmpty()) ? customerStatsList.getFirst() : new Object[3];
        Long activePolicies = numberToLong(policyAssignClient.getActivePoliciesCount(customerId));
        Double totalCoverage = numberToDouble(stats.length>1?stats[1]:0); // total coverage
        Double annualPremiums = numberToDouble(stats.length>2?stats[2]:0); // total premium

        Map<String, Object> claimSummary = claimClient.getCustomerSummary(customerId);
        Long totalClaims = numberToLong(claimSummary.get("totalClaims"));
        Long approvedClaims = numberToLong(claimSummary.get("approvedClaims"));
        Long pendingClaims = numberToLong(claimSummary.get("pendingClaims"));
        Double totalClaimValue = numberToDouble(claimSummary.get("totalClaimAmount"));

        return new CustomerStatsDTO(activePolicies, totalClaims, pendingClaims, approvedClaims, numberToLong(annualPremiums), numberToLong(totalCoverage), numberToLong(totalClaimValue));
    }


    @Override
    public Page<CustomerItemDTO> getTopCustomers(Long agentId) {
        Pageable pageable = Pageable.ofSize(10);
        Page<Object[]> data = policyAssignClient.getTopCustomersForAgent(agentId, 0, 10);
        if (data == null) {
            return new PageImpl<>(Collections.emptyList(), pageable, 0);
        }
        return data.map(this::mapToCustomerItemDTO);
    }
    private CustomerItemDTO mapToCustomerItemDTO(Object obj) {
        Object[] arr = (Object[]) obj;

        UserResponseDTO customer = userClient.getUserById(((Number) arr[0]).longValue());
        if (customer == null) {
            return new CustomerItemDTO(-1L, "", 0L, 0L, 0L);
        }

        Long id = ((Number) arr[0]).longValue();
        String name = customer.getName();
        Long totalPolicies = ((Number) arr[1]).longValue();
        Double totalPremium = 0.0D;
        Double totalCoverage = 0.0D;

        // Get policy details from PolicyAssign service
        Page<PolicyDTO> policies = policyAssignClient.getPoliciesAssignedToCustomer(customer.getId(), 0, totalPolicies.intValue());
        if (policies != null) {
            for (PolicyDTO p : policies.getContent()) {
                totalPremium += p.getPremiumAmount();
                totalCoverage += p.getCoverageAmount();
            }
        }

        return new CustomerItemDTO(id, name, totalPolicies, numberToLong(totalPremium), numberToLong(totalCoverage));
    }
    private AgentItemDTO mapToAgentItemDTO(Object obj) {
        Object[] arr = (Object[]) obj;
        Long id = ((Number) arr[0]).longValue();
        UserResponseDTO agent = userClient.getUserById(id);
        if (agent == null) {
            return new AgentItemDTO(-1L, "", 0L, 0.0f);
        }
        String name = agent.getName();
        Long customerCount = ((Number) arr[1]).longValue();
        Double avgRating = (Double) arr[2];
        return new AgentItemDTO(id, name, customerCount, Float.parseFloat(String.format("%.2f", Float.valueOf(String.valueOf(avgRating)))));
    }

    @Override
    public Page<AgentItemDTO> getTopAgents() {
        Pageable pageable = Pageable.ofSize(10);
        Page<Object[]> data = policyAssignClient.getTopAgents(0, 10);
        if (data == null) {
            return new PageImpl<>(Collections.emptyList(), pageable, 0);
        }
        return data.map(this::mapToAgentItemDTO);
    }

    private RecentClaimItemDTO mapToRecentClaimItemDTO(ClaimDisplayDTO dto) {
        Long claimId = dto.getId();
        Long policyId = dto.getPolicy().getId();
        String customerName = dto.getCustomer().getName();
        Long customerId = dto.getCustomer().getId();
        String policyName = dto.getPolicy().getPolicyName();
        Long claimAmount = dto.getClaimAmount();
        java.time.LocalDateTime dateFilled = dto.getDateFilled();
        return new RecentClaimItemDTO(claimId, policyId, customerName, customerId, policyName, numberToLong(claimAmount), dateFilled);
    }

    @Override
    public Page<RecentClaimItemDTO> getRecentClaims() {
        Page<ClaimDisplayDTO> data = claimClient.getAllClaimsByIDsAndStatus("admin", "", null, "", 0, 10, "dateFilled", "desc");
        return data.map(this::mapToRecentClaimItemDTO);
    }

    @Override
    public Page<RecentClaimItemDTO> getRecentClaimsForAgent(Long agentId) {
        Page<ClaimDisplayDTO> data = claimClient.getAllClaimsByIDsAndStatus("agent", "", agentId, "", 0, 10, "dateFilled", "desc");
        return data.map(this::mapToRecentClaimItemDTO);
    }

    private CustomerRecentClaimItemDTO mapToCustomerRecentClaimItemDTO(ClaimDisplayDTO dto) {
        Long claimId = dto.getId();
        Long policyId = dto.getPolicy().getId();
        String policyName = dto.getPolicy().getPolicyName();
        java.time.LocalDateTime dateFilled = dto.getDateFilled();
        String status = dto.getStatus().toString();
        return new CustomerRecentClaimItemDTO(claimId, policyId, policyName, dateFilled, status);
    }

    @Override
    public Page<CustomerRecentClaimItemDTO> getRecentClaimsForCustomer(Long customerId) {
        Page<ClaimDisplayDTO> data = claimClient.getAllClaimsByIDsAndStatus("customer", "", customerId, "", 0, 10, "dateFilled", "desc");
        return data.map(this::mapToCustomerRecentClaimItemDTO);
    }
}