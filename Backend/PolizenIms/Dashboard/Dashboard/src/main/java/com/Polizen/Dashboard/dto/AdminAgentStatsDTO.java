package com.Polizen.Dashboard.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AdminAgentStatsDTO {
    private Long totalCustomers;
    private Long activeCustomers;
    private Long totalAgents;
    private Long activeAgents;
    private Long totalPolicies;
    private Long activePolicies;
    private Long totalPremium;
    private Long totalCoverage;
    private Long averagePremium;
    private Long averageCoverage;
    private Long totalClaims;
    private Long approvedClaims;
    private Long pendingClaims;
    private Long totalClaimValue;
    private Long totalApprovedClaimValue;
    private Float avgAgentRating;
}
