package com.Polizen.PolicyAssign.dto;

import lombok.Data;

@Data
public class UserResponseDTO {
    private Long id;
    private String name;
    private String email;
    private Long phoneNumber;
    private String address;
    private String photo;
    private boolean status;
    private String role; // Changed from UserRole enum to String - will be validated via Feign client
}
