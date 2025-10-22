package com.Polizen.Dashboard.dto;


import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class CustomerRecentClaimItemDTO {
    private Long id;
    private Long policyId;
    private String policyName;
    private LocalDateTime date;
    private String status;
}
