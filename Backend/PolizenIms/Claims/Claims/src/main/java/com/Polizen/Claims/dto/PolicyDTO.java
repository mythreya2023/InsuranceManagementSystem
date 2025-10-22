package com.Polizen.Claims.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PolicyDTO {
    private Long id;
    private String policyName;
    private String type; // Changed from PolicyTypes enum to String - validated via Feign client
    private Double coverageAmount;
    private Double premiumAmount;
    private Long validityPeriod;
    private String benefits;
    private String status; // Changed from PolicyStatus enum to String - validated via Feign client
    private java.time.LocalDateTime createdDate;
    private java.time.LocalDateTime updatedDate;
}
