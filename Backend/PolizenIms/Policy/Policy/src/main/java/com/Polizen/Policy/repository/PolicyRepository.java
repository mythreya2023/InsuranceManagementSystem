package com.Polizen.Policy.repository;

import com.Polizen.Policy.entity.Policy;
import com.Polizen.Policy.enums.PolicyStatus;
import com.Polizen.Policy.enums.PolicyTypes;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PolicyRepository extends JpaRepository<Policy, Long> {

    // Find by type
    @Query("SELECT p FROM Policy p WHERE p.type = :type")
    Page<Policy> findByType(@Param("type") PolicyTypes type, Pageable pageable);

    // Find by status
    @Query("SELECT p FROM Policy p WHERE p.status = :status")
    Page<Policy> findByStatus(@Param("status") PolicyStatus status, Pageable pageable);

    // Find by status and type
    @Query("SELECT p FROM Policy p WHERE p.status = :status AND p.type = :type")
    Page<Policy> findByStatusAndType(@Param("status") PolicyStatus status, @Param("type") PolicyTypes type, Pageable pageable);

    // Find by policy name containing, type, and status
    @Query("SELECT p FROM Policy p WHERE LOWER(p.policyName) LIKE LOWER(CONCAT('%', :policyName, '%')) AND p.type = :type AND p.status = :status")
    Page<Policy> findByPolicyNameContainingAndTypeAndStatus(@Param("policyName") String policyName, @Param("type") PolicyTypes type, @Param("status") PolicyStatus status, Pageable pageable);

    // Find by policy name containing and type
    @Query("SELECT p FROM Policy p WHERE LOWER(p.policyName) LIKE LOWER(CONCAT('%', :policyName, '%')) AND p.type = :type")
    Page<Policy> findByPolicyNameContainingAndType(@Param("policyName") String policyName, @Param("type") PolicyTypes type, Pageable pageable);

    // Find by policy name containing and status
    @Query("SELECT p FROM Policy p WHERE LOWER(p.policyName) LIKE LOWER(CONCAT('%', :policyName, '%')) AND p.status = :status")
    Page<Policy> findByPolicyNameContainingAndStatus(@Param("policyName") String policyName, @Param("status") PolicyStatus status, Pageable pageable);

    // Find by policy name containing
    @Query("SELECT p FROM Policy p WHERE LOWER(p.policyName) LIKE LOWER(CONCAT('%', :policyName, '%'))")
    Page<Policy> findByPolicyNameContaining(@Param("policyName") String policyName, Pageable pageable);

    // Find by policy name containing return's Lists
    @Query("SELECT p FROM Policy p WHERE LOWER(p.policyName) LIKE LOWER(CONCAT('%', :policyName, '%'))")
    List<Policy> findByPolicyName(@Param("policyName") String policyName, Pageable pageable);


    // Count by status
    @Query("SELECT COUNT(p) FROM Policy p WHERE p.status = :status")
    long countByStatus(@Param("status") PolicyStatus status);
}
