package com.Polizen.Dashboard.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class PolicyDTO {
    private Long id;
    private String policyName;
    private String type;
    private Double coverageAmount;
    private Double premiumAmount;
    private Long validityPeriod;
    private String benefits;
    private String status;
    private LocalDateTime createdDate;
    private LocalDateTime updatedDate;
}

