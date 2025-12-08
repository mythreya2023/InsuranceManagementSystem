package com.Polizen.Users.dto;

import com.Polizen.Users.enums.UserRole;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UserDTO {

    private Long id;
    private String name;
    private String email;
    private Long phoneNumber;
    private String address;
    private String photo;
    private String password;
    private boolean status;
    private UserRole role; // Changed from UserRole enum to String - Users service is authoritative
}
