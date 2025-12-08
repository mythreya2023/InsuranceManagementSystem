package com.Polizen.PolicyAssign.entity;

import com.Polizen.PolicyAssign.enums.PaymentPeriodType;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "policyAssigns")
public class PolicyAssign {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long assignId;

    @Column(name = "agent_id", nullable = false)
    private Long agentId;

    @Column(name = "customer_id", nullable = false)
    private Long customerId;

    @Column(name = "policy_id", nullable = false)
    private Long policyId;

    private float agentRating;
    private Double amountPaid;
    private LocalDateTime lastPaid;
    private LocalDateTime policyFromDate;
    private LocalDateTime policyToDate;

    @Enumerated(EnumType.STRING)
    private PaymentPeriodType paymentPeriodType;

    @Column(name = "is_active", nullable = false)
    private Boolean isActive;

    @PrePersist
    public void prePersist() {
        if (isActive == null) {
            isActive = true;
        }
    }
}
