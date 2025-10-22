package com.Polizen.Dashboard.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class ClaimDTO {
    private Long id;
    private Long customerId;
    private Long policyId;
    private Long agentId;
    private Long claimAmount;
    private String claimReason;
    private String supportingDocs;
    private LocalDateTime dateFilled;
    private String status;
    private LocalDateTime dateStatusChanged;
}

