package com.Polizen.Claims.dto;

import com.Polizen.Claims.enums.ClaimStatus;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ClaimDisplayDTO {
    private Long id;
    private UserResponseDTO customer;
    private PolicyDTO policy;
    private UserResponseDTO agent;
    private Long claimAmount;
    private String claimReason;
    private String supportingDocs;
    private LocalDateTime dateFilled;
    private ClaimStatus status;
    private LocalDateTime dateStatusChanged;
} 