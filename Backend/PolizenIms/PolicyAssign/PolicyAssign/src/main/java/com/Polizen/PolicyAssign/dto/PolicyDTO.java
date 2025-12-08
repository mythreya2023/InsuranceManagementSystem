package com.Polizen.PolicyAssign.dto;

import com.Polizen.PolicyAssign.enums.PolicyStatus;
import com.Polizen.PolicyAssign.enums.PolicyTypes;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PolicyDTO {
    private Long id;
    private String policyName;
    private PolicyTypes type; // Changed from PolicyTypes enum to String - validated via Feign client
    private Double coverageAmount;
    private Double premiumAmount;
    private Long validityPeriod;
    private String benefits;
    private PolicyStatus status; // Changed from PolicyStatus enum to String - validated via Feign client
    private LocalDateTime createdDate;
    private LocalDateTime updatedDate;
}
