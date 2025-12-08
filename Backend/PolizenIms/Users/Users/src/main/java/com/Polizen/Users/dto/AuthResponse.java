package com.Polizen.Users.dto;

import com.Polizen.Users.enums.UserRole;
import lombok.Data;

@Data
public class AuthResponse {
	private String token;
	private String tokenType = "Bearer";
	private Long userId;
	private String name;
	private String email;
	private UserRole role;

	public AuthResponse(String token, Long userId, String name, String email, UserRole role) {
		this.token = token;
		this.userId = userId;
		this.name = name;
		this.email = email;
		this.role = role;
	}
} 