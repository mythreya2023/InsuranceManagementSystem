package com.Polizen.Dashboard.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CustomerStatsDTO {
    private Long activePolicies;
    private Long totalClaims;
    private Long pendingClaims;
    private Long approvedClaims;
    private Long annualPremiums;
    private Long totalCoverage;
    private Long totalClaimValue; // optional: sum of claim amounts (out of scope here
}
