package com.Polizen.Dashboard.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CustomerItemDTO {
    private Long id;
    private String name;
    private Long totalPolicies;
    private Long totalPremium;
    private Long totalCoverage;

}
