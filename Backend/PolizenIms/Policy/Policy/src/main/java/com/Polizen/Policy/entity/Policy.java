package com.Polizen.Policy.entity;


import com.Polizen.Policy.enums.PolicyStatus;
import com.Polizen.Policy.enums.PolicyTypes;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "policies")
public class Policy {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id; // primary key
    private String policyName;
    private Double coverageAmount;
    private Double premiumAmount;
    private Long validityPeriod; //no.of Years
    private String benefits;
    private java.time.LocalDateTime createdDate;
    private java.time.LocalDateTime updatedDate;

    @Enumerated(EnumType.STRING)
    private PolicyTypes type;

    @Enumerated(EnumType.STRING)
    private PolicyStatus status;
}
