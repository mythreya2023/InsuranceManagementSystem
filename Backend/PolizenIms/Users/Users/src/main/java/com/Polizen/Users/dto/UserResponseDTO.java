package com.Polizen.Users.dto;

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
    private String role; // Changed from UserRole enum to String - Users service is authoritative
}
