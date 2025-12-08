package com.Polizen.PolicyAssign.dto;

import com.Polizen.PolicyAssign.enums.PaymentPeriodType;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PolicyAssignDTO {
    private Long assignId;
    private Long agentId;
    private Long customerId;
    private Long policyId;
    private float agentRating;
    private Double amountPaid;
    private LocalDateTime lastPaid;
    private LocalDateTime policyFromDate;
    private LocalDateTime policyToDate;
    private PaymentPeriodType paymentPeriodType; // Changed from enum to String - will be validated via Feign client
}
