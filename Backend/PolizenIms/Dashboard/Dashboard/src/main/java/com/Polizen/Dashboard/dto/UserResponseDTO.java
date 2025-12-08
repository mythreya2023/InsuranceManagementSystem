package com.Polizen.Dashboard.dto;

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
    private String role;
}

