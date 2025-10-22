package com.Polizen.Claims.dto;

import com.Polizen.Claims.enums.ClaimStatus;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ClaimDTO {
    private Long id;
    private Long customerId;
    private Long policyId;
    private Long agentId;
    private Long claimAmount;
    private String claimReason;
    private String supportingDocs;
    private LocalDateTime dateFilled;
    private ClaimStatus status; // Changed from ClaimStatus enum to String - will be validated via Feign client
    private LocalDateTime dateStatusChanged;
}
