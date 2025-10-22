package com.Polizen.PolicyAssign.dto;

import com.Polizen.PolicyAssign.enums.PaymentPeriodType;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class PolicyAssignDetailsDTO {

    private Long assignId;
    private PolicyDTO policy;
    private Long agentId;
    private String agentName;
    private String agentPhoto;
    private Long customerId;
    private float agentRating;
    private Double amountPaid;
    private LocalDateTime lastPaid;
    private LocalDateTime policyFromDate;
    private LocalDateTime policyToDate;
    private PaymentPeriodType paymentPeriodType;
} 