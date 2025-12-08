package com.Polizen.Users.controller;

import com.Polizen.Users.dto.UserDTO;
import com.Polizen.Users.dto.UserResponseDTO;
import com.Polizen.Users.enums.UserRole;
import com.Polizen.Users.service.UserService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/users")
public class UserController {

    private final UserService service;

    public UserController(UserService service) {
        this.service = service;
    }

    @PostMapping("/create")
    public ResponseEntity<UserResponseDTO> createUser(@RequestBody UserDTO dto) {
        UserResponseDTO created = service.createUser(dto);
        return ResponseEntity.ok(created);
    }

    @GetMapping
    public ResponseEntity<List<UserResponseDTO>> getAllUsers() {
        return ResponseEntity.ok(service.getAllUsers());
    }

    @GetMapping("/{id}")
    public ResponseEntity<UserResponseDTO> getUserById(@PathVariable Long id) {
        UserResponseDTO dto = service.getUserById(id);
        return ResponseEntity.ok(dto);
    }

    @PostMapping("/pwd/{id}/{pwd}")
    public ResponseEntity<Boolean> updateUserPwd(@PathVariable Long id, @PathVariable String pwd){
        boolean updated = service.updateUserPassword(id,pwd);
        return ResponseEntity.ok(updated);
    }

    @PatchMapping("/edit/{id}")
    public ResponseEntity<UserResponseDTO> patchUser(
            @PathVariable Long id,
            @RequestBody Map<String, Object> updates) {
        UserResponseDTO updatedUser = service.patchUser(id, updates);
        return ResponseEntity.ok(updatedUser);
    }


    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteUser(@PathVariable Long id) {
        boolean deleted = service.deleteUser(id);
        return deleted ? ResponseEntity.ok("User deleted") : ResponseEntity.notFound().build();
    }


    @GetMapping("/role/{role}")
    public ResponseEntity<Page<UserResponseDTO>> getUsersByRole(
            @PathVariable String role,
            @RequestParam(defaultValue = "") String q,
            @RequestParam(defaultValue = "") String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "asc") String direction) {

        try {
            UserRole userRole = UserRole.valueOf(role.toUpperCase());
            Sort sort = direction.equalsIgnoreCase("desc") ?
                    Sort.by(sortBy).descending() :
                    Sort.by(sortBy).ascending();

            Pageable pageable = PageRequest.of(page, size, sort);
            Page<UserResponseDTO> users = service.getUsersBySearchAndRoleAndStatus(q, String.valueOf(userRole), status, pageable);
            return ResponseEntity.ok(users);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        }
    }



}
