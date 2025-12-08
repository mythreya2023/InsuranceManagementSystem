package com.Polizen.Policy.dto;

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
    private UserRole role;
}

enum UserRole {
    ADMIN, AGENT, CUSTOMER
}
