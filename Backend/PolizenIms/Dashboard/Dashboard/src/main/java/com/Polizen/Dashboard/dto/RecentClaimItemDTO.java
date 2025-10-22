package com.Polizen.Dashboard.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class RecentClaimItemDTO {
	private Long id;
	private Long policyId;
	private String name;
	private Long customerId;
	private String policyName;
	private Long claimAmount;
	private LocalDateTime dateFilled; // formatted date string for display

} 