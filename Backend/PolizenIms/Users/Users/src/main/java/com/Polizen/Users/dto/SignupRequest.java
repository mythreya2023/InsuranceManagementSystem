package com.Polizen.Users.dto;

import com.Polizen.Users.enums.UserRole;
import lombok.Data;

@Data
public class SignupRequest {
	private String name;
	private String email;
	private String password;
	private String address;
	private Long phoneNumber;
	private UserRole role;
} 