package com.Polizen.Users.service;

import com.Polizen.Users.client.NotificationClient;
import com.Polizen.Users.dto.NotificationDTO;
import com.Polizen.Users.dto.UserDTO;
import com.Polizen.Users.dto.UserResponseDTO;
import com.Polizen.Users.entity.User;
import com.Polizen.Users.enums.NotificationType;
import com.Polizen.Users.enums.UserRole;
import com.Polizen.Users.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class UserServiceImpl implements UserService {

    @Autowired
    private final UserRepository userRepository;

    private final PasswordEncoder passwordEncoder;

    @Autowired
    private NotificationClient notificationClient;

    public UserServiceImpl(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    private UserDTO convertToDTO(User user) {
        UserDTO dto = new UserDTO();
        dto.setId(user.getId());
        dto.setName(user.getName());
        dto.setEmail(user.getEmail());
        dto.setPhoneNumber(user.getPhoneNumber());
        dto.setAddress(user.getAddress());
        dto.setPhoto(user.getPhoto());
        dto.setPassword(user.getPassword());
        dto.setStatus(user.isStatus());
        dto.setRole(user.getRole());
        return dto;
    }

    private UserResponseDTO convertToResponseDTO(User user) {
        UserResponseDTO dto = new UserResponseDTO();
        dto.setId(user.getId());
        dto.setName(user.getName());
        dto.setEmail(user.getEmail());
        dto.setPhoneNumber(user.getPhoneNumber());
        dto.setAddress(user.getAddress());
        dto.setPhoto(user.getPhoto());
        dto.setStatus(user.isStatus());
        dto.setRole(String.valueOf(user.getRole()));
        return dto;
    }

    private User convertToEntity(UserDTO dto) {
        User user = new User();
        user.setId(dto.getId());
        user.setName(dto.getName());
        user.setEmail(dto.getEmail());
        user.setPhoneNumber(dto.getPhoneNumber());
        user.setAddress(dto.getAddress());
        user.setPhoto(dto.getPhoto());
        user.setPassword(dto.getPassword());
        user.setStatus(dto.isStatus());
        user.setRole(dto.getRole());
        return user;
    }

    @Override
    public UserResponseDTO getUserById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + id));
        return convertToResponseDTO(user);
    }

    @Override
    public List<UserResponseDTO> getAllUsers() {
        return userRepository.findAll().stream()
                .map(this::convertToResponseDTO)
                .collect(Collectors.toList());
    }

    @Override
    public UserResponseDTO createUser(UserDTO userDTO) {
        // Validate user role using authoritative enum values
        if (userDTO.getRole() != null && isValidUserRole(String.valueOf(userDTO.getRole()))) {
            throw new RuntimeException("Invalid user role: " + userDTO.getRole());
        }

        User user = convertToEntity(userDTO);
        if (user.getPassword() != null) {
            user.setPassword(passwordEncoder.encode(user.getPassword()));
        }
        UserResponseDTO savedUser = convertToResponseDTO(userRepository.save(user));

        // Send welcome notification for new users
        try {
            NotificationDTO notification = new NotificationDTO();
            notification.setNotifyFrom(1L);
            notification.setType(NotificationType.INFO);
            notification.setNotifyTo(savedUser.getId().toString());
            notification.setMessage("Welcome to Polizen Insurance! Your account has been created successfully.");
            notification.setLink("/users/" + savedUser.getId());
            notificationClient.createNotification(notification);
        } catch (Exception e) {
            System.err.println("Failed to send welcome notification: " + e.getMessage());
        }

        return savedUser;
    }

    @Override
    public boolean updateUserPassword(Long id, String pwd) {
        User updated = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + id));

        if (pwd != null && !pwd.isEmpty()) {
            updated.setPassword(passwordEncoder.encode(pwd));
            userRepository.save(updated);
            return true;
        } else {
            return false;
        }
    }

    @Override
    public UserResponseDTO patchUser(Long id, Map<String, Object> updates) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + id));

        updates.forEach((key, value) -> {
            switch (key) {
                case "name":
                    user.setName((String) value);
                    break;
                case "email":
                    user.setEmail((String) value);
                    break;
                case "phoneNumber":
                    user.setPhoneNumber(Long.valueOf(value.toString()));
                    break;
                case "address":
                    user.setAddress((String) value);
                    break;
                case "photo":
                    user.setPhoto((String) value);
                    break;
                case "password":
                    user.setPassword((String) value);
                    break;
                case "status":
                    user.setStatus((Boolean) value);
                    break;
                case "role":
                    String newRole = value.toString();
                    if (isValidUserRole(newRole)) {
                        throw new RuntimeException("Invalid user role: " + newRole);
                    }
                    user.setRole(UserRole.valueOf(newRole));
                    break;
                default:
                    throw new IllegalArgumentException("Invalid field: " + key);
            }
        });

        User updatedUser = userRepository.save(user);
        return convertToResponseDTO(updatedUser);
    }

    @Override
    public boolean deleteUser(Long id) {
        userRepository.deleteById(id);
        return true;
    }

    @Override
    public Page<UserResponseDTO> getUsersBySearchAndRoleAndStatus(String searchQuery, String role, String status, Pageable pageable) {
        // Validate role using authoritative enum values
        if (role != null && !role.isEmpty() && isValidUserRole(role)) {
            throw new RuntimeException("Invalid user role: " + role);
        }

        // Convert String role to actual role for repository query
        Page<User> userPage;
        if(searchQuery.trim().isEmpty()) {
            if(status.equalsIgnoreCase("true")||status.equalsIgnoreCase("false")){
                userPage = userRepository.findByRoleAndStatus(UserRole.valueOf(role), Boolean.parseBoolean(status), pageable);
            }else{
                userPage = userRepository.findByRole(UserRole.valueOf(role), pageable);
            }
        }else {
            if(status.equalsIgnoreCase("true")||status.equalsIgnoreCase("false")) {
                userPage = userRepository.findBySearchAndRoleAndStatus(searchQuery, UserRole.valueOf(role), Boolean.parseBoolean(status), pageable);
            }else {
                userPage = userRepository.findBySearchAndRole(searchQuery, UserRole.valueOf(role), pageable);
            }
        }
        return userPage.map(this::convertToResponseDTO);
    }

    // Internal validation method for authoritative enum values
    private boolean isValidUserRole(String role) {
        return role == null || (!role.equals("ADMIN") && !role.equals("AGENT") && !role.equals("CUSTOMER"));
    }
}
