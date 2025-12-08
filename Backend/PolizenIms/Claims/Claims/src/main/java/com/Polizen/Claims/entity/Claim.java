package com.Polizen.Claims.entity;

import com.Polizen.Claims.enums.ClaimStatus;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "claims")
public class Claim {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "customer_id", nullable = false)
    private Long customerId;

    @Column(name = "policy_id", nullable = false)
    private Long policyId;

    @Column(name = "agent_id", nullable = false)
    private Long agentId;

    private Long claimAmount;
    private String claimReason;
    private String supportingDocs;
    private LocalDateTime dateFilled;

    // Changed from ClaimStatus enum to String - will be validated via Feign client
    private ClaimStatus status;
    private LocalDateTime dateStatusChanged;
}
