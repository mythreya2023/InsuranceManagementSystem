package com.Polizen.Users.service;

import com.Polizen.Users.dto.UserDTO;
import com.Polizen.Users.dto.UserResponseDTO;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.Map;

public interface UserService {
    UserResponseDTO getUserById(Long id);
    List<UserResponseDTO> getAllUsers();
    UserResponseDTO createUser(UserDTO userDTO);
    boolean updateUserPassword(Long id, String pwd);
    UserResponseDTO patchUser(Long id, Map<String, Object> updates);
    boolean deleteUser(Long id);
    Page<UserResponseDTO> getUsersBySearchAndRoleAndStatus(String searchQuery, String role, String status, Pageable pageable);
}
