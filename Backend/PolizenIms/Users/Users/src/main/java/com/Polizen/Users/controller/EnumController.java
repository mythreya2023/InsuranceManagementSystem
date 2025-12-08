package com.Polizen.Users.controller;

import com.Polizen.Users.enums.UserRole;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Arrays;
import java.util.List;

@RestController
@RequestMapping("/enums")
public class EnumController {

    @GetMapping("/user-roles")
    public ResponseEntity<List<UserRole>> getUserRoles() {
        return ResponseEntity.ok(Arrays.asList(UserRole.values()));
    }

    @GetMapping("/user-roles/{role}")
    public ResponseEntity<UserRole> getUserRole(@PathVariable String role) {
        try {
            UserRole userRole = UserRole.valueOf(role.toUpperCase());
            return ResponseEntity.ok(userRole);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @PostMapping("/user-roles/validate")
    public ResponseEntity<Boolean> validateUserRole(@RequestBody String role) {
        try {
            UserRole.valueOf(role.toUpperCase());
            return ResponseEntity.ok(true);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.ok(false);
        }
    }
}
