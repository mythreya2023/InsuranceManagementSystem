package com.Polizen.Claims.repository;

import com.Polizen.Claims.entity.Claim;
import com.Polizen.Claims.enums.ClaimStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ClaimsRepository extends JpaRepository<Claim, Long> {

    // Search claims by status, customer and either claim reason OR policy IDs (from policy names search)
    @Query("SELECT c FROM Claim c WHERE c.status = :status AND c.customerId = :customerId AND " +
           "(LOWER(c.claimReason) LIKE LOWER(CONCAT('%', :query, '%')) OR c.policyId IN :policyIds)")
    Page<Claim> findAllByStatusAndCustomerIdWithPolicySearch(@Param("query") String query, @Param("status") ClaimStatus status,
                                                            @Param("customerId") Long customerId, @Param("policyIds") List<Long> policyIds, Pageable pageable);

    // Search claims by status, agent and either claim reason OR policy IDs (from policy names search)
    @Query("SELECT c FROM Claim c WHERE c.status = :status AND c.agentId = :agentId AND " +
           "(LOWER(c.claimReason) LIKE LOWER(CONCAT('%', :query, '%')) OR c.policyId IN :policyIds)")
    Page<Claim> findAllByStatusAndAgentIdWithPolicySearch(@Param("query") String query, @Param("status") ClaimStatus status,
                                                         @Param("agentId") Long agentId, @Param("policyIds") List<Long> policyIds, Pageable pageable);

    // Search claims by customer and either claim reason OR policy IDs (from policy names search)
    @Query("SELECT c FROM Claim c WHERE c.customerId = :customerId AND " +
           "(LOWER(c.claimReason) LIKE LOWER(CONCAT('%', :query, '%')) OR c.policyId IN :policyIds)")
    Page<Claim> findAllByCustomerIdWithPolicySearch(@Param("query") String query, @Param("customerId") Long customerId,
                                                   @Param("policyIds") List<Long> policyIds, Pageable pageable);

    // Search claims by agent and either claim reason OR policy IDs (from policy names search)
    @Query("SELECT c FROM Claim c WHERE c.agentId = :agentId AND " +
           "(LOWER(c.claimReason) LIKE LOWER(CONCAT('%', :query, '%')) OR c.policyId IN :policyIds)")
    Page<Claim> findAllByAgentIdWithPolicySearch(@Param("query") String query, @Param("agentId") Long agentId,
                                                @Param("policyIds") List<Long> policyIds, Pageable pageable);

    // Original methods for backward compatibility (now using ClaimStatus)
    @Query("SELECT c FROM Claim c WHERE c.status = :status AND c.customerId = :customerId AND (LOWER(c.claimReason) LIKE LOWER(CONCAT('%', :query, '%')))")
    Page<Claim> findAllByStatusAndCustomerId(@Param("query") String query, @Param("status") ClaimStatus status, @Param("customerId") Long customerId, Pageable pageable);

    @Query("SELECT c FROM Claim c WHERE c.status = :status AND c.agentId = :agentId AND (LOWER(c.claimReason) LIKE LOWER(CONCAT('%', :query, '%')))")    Page<Claim> findAllByStatusAndAgentId(@Param("query") String query, @Param("status") ClaimStatus status, @Param("agentId") Long agentId, Pageable pageable);

    @Query("SELECT c FROM Claim c WHERE c.customerId = :customerId AND (LOWER(c.claimReason) LIKE LOWER(CONCAT('%', :query, '%')))")    Page<Claim> findAllByCustomerId(@Param("query") String query, @Param("customerId") Long customerId, Pageable pageable);

    @Query("SELECT c FROM Claim c WHERE c.agentId = :agentId AND (LOWER(c.claimReason) LIKE LOWER(CONCAT('%', :query, '%')))")    Page<Claim> findAllByAgentId(@Param("query") String query, @Param("agentId") Long agentId, Pageable pageable);

    Page<Claim> findAllByStatus(ClaimStatus status, Pageable pageable);

    Page<Claim> findAll(Pageable pageable);

    @Query("SELECT c FROM Claim c WHERE c.id = :id AND c.customerId = :customerId")
    Optional<Claim> findByIdAndCustomerId(@Param("id") Long id, @Param("customerId") Long customerId);

    @Query("SELECT c FROM Claim c WHERE c.id = :id AND c.agentId = :agentId")
    Optional<Claim> findByIdAndAgentId(@Param("id") Long id, @Param("agentId") Long agentId);

    @Query("SELECT CASE WHEN COUNT(c) > 0 THEN true ELSE false END FROM Claim c WHERE c.policyId = :policyId AND c.customerId = :customerId AND c.agentId = :agentId")
    boolean existsByPolicyIdAndCustomerIdAndAgentId(@Param("policyId") Long policyId, @Param("customerId") Long customerId, @Param("agentId") Long agentId);

    // Metrics
    @Query("SELECT COUNT(c) FROM Claim c WHERE c.agentId = :agentId")
    Long countByAgentId(@Param("agentId") Long agentId);

    @Query("SELECT COUNT(c) FROM Claim c WHERE c.customerId = :customerId")
    Long countByCustomerId(@Param("customerId") Long customerId);

    @Query("SELECT SUM(c.claimAmount) FROM Claim c WHERE c.agentId = :agentId")
    Double sumAllClaimAmountsByAgentId(@Param("agentId") Long agentId);

    @Query("SELECT SUM(c.claimAmount) FROM Claim c WHERE c.customerId = :customerId")
    Double sumAllClaimAmountsByCustomerId(@Param("customerId") Long customerId);

    @Query("SELECT SUM(c.claimAmount) FROM Claim c")
    Double sumAllClaimAmounts();

    @Query("SELECT COUNT(c) FROM Claim c WHERE c.status = :status AND c.agentId = :agentId")
    Long countByStatusAndAgentId(@Param("status") ClaimStatus status, @Param("agentId") Long agentId);

    @Query("SELECT COUNT(c) FROM Claim c WHERE c.status = :status AND c.customerId = :customerId")
    Long countByStatusAndCustomerId(@Param("status") ClaimStatus status, @Param("customerId") Long customerId);

    @Query("SELECT COUNT(c) FROM Claim c WHERE c.status = :status")
    Long countByStatus(@Param("status") ClaimStatus status);

    @Query("SELECT SUM(c.claimAmount) FROM Claim c WHERE c.status = :status AND c.agentId = :agentId")
    Double sumClaimAmountsByStatusByAgentId(@Param("status") ClaimStatus status, @Param("agentId") Long agentId);

    @Query("SELECT SUM(c.claimAmount) FROM Claim c WHERE c.status = :status")
    Double sumClaimAmountsByStatus(@Param("status") ClaimStatus status);

}
