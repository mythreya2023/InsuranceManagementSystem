package com.Polizen.Policy.dto;

import com.Polizen.Policy.enums.PolicyStatus;
import com.Polizen.Policy.enums.PolicyTypes;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PolicyDTO {
    private Long id;
    private String policyName;
    private PolicyTypes type;
    private Double coverageAmount;
    private Double premiumAmount;
    private Long validityPeriod;
    private String benefits;
    private PolicyStatus status;
    private java.time.LocalDateTime createdDate;
    private java.time.LocalDateTime updatedDate;
}
