package com.Polizen.Users.entity;

import com.Polizen.Users.enums.UserRole;
import jakarta.persistence.*;
import lombok.Data;

@Data
@Entity
@Table(name = "users")
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String name;
    @Column(unique = true)
    private String email;
    @Column(unique = true)
    private Long phoneNumber;
    private String address;
    private String photo;
    private String password;
    private boolean status = true;

    // Changed from UserRole enum to String - Users service is authoritative for roles
    private UserRole role;
}
