package com.Polizen.Users.dto;

import lombok.Data;

@Data
public class AuthRequest {
	private String email;
	private String password;
} 