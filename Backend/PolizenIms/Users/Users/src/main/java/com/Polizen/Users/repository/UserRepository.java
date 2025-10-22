package com.Polizen.Users.repository;

import com.Polizen.Users.entity.User;
import com.Polizen.Users.enums.UserRole;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long>{

    // Only users with the given role are searched
    @Query("SELECT u FROM User u WHERE (LOWER(u.name) LIKE LOWER(CONCAT('%', :searchQuery, '%')) OR LOWER(u.email) LIKE LOWER(CONCAT('%', :searchQuery, '%'))) AND u.role = :role")
    Page<User> findBySearchAndRole(@Param("searchQuery") String searchQuery, @Param("role") UserRole role, Pageable pageable);

    @Query("SELECT u FROM User u WHERE (LOWER(u.name) LIKE LOWER(CONCAT('%', :searchQuery, '%')) OR LOWER(u.email) LIKE LOWER(CONCAT('%', :searchQuery, '%'))) AND u.role = :role AND u.status = :status")
    Page<User> findBySearchAndRoleAndStatus(@Param("searchQuery") String searchQuery, @Param("role") UserRole role, @Param("status") Boolean status, Pageable pageable);

    Page<User> findByRole(UserRole role, Pageable pageable);
    Page<User> findByRoleAndStatus(UserRole role, Boolean status, Pageable pageable);

    Optional<User> findByEmail(String email);
    Boolean existsByEmail(String email);

    // New case-insensitive helpers
    Optional<User> findByEmailIgnoreCase(String email);
    Boolean existsByEmailIgnoreCase(String email);

    // Admin metrics
    Long countByRole(UserRole role);
    Long countByRoleAndStatus(UserRole userRole, Boolean status);
}
