package com.Polizen.Dashboard.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AgentItemDTO {
	private Long id;
	private String name;
	private Long totalCustomers;
	private Float avgRating;
} 