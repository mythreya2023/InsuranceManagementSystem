package com.Polizen.PolicyAssign.repository;

import com.Polizen.PolicyAssign.entity.PolicyAssign;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface PolicyAssignRepository extends JpaRepository<PolicyAssign, Long> {

    // Basic queries
    @Query("SELECT pa FROM PolicyAssign pa WHERE pa.agentId = :agentId")
    Page<PolicyAssign> findByAgentId(@Param("agentId") Long agentId, Pageable pageable);
    Page<PolicyAssign> findByCustomerId(Long customerId, Pageable pageable);
    Page<PolicyAssign> findByPolicyId(Long policyId, Pageable pageable);

    List<PolicyAssign> findByAgentIdAndCustomerId(Long agentId, Long customerId);

    @Query("SELECT pa FROM PolicyAssign pa WHERE pa.assignId = :id")
    PolicyAssign findByAssignId(@Param("id") Long id);


    @Query("SELECT pa FROM PolicyAssign pa WHERE pa.policyToDate < :currentDate")
    List<PolicyAssign> findExpiredPolicies(@Param("currentDate") LocalDateTime currentDate);

    @Query("SELECT pa FROM PolicyAssign pa WHERE pa.policyToDate BETWEEN :startDate AND :endDate")
    List<PolicyAssign> findPoliciesExpiringBetween(@Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate);

    Long countByAgentId(Long agentId);
    Long countByCustomerId(Long customerId);

    @Query("SELECT AVG(pa.agentRating) FROM PolicyAssign pa WHERE pa.agentId = :agentId")
    Double getAverageRatingForAgent(@Param("agentId") Long agentId);

    // Enhanced queries to support policy search within assignments (using policy IDs from Feign calls)
    @Query("SELECT pa FROM PolicyAssign pa WHERE pa.customerId = :customerId AND pa.policyId IN :policyIds")
    Page<PolicyAssign> findAllByCustomerIdAndPolicyIds(@Param("customerId") Long customerId, @Param("policyIds") List<Long> policyIds, Pageable pageable);

    @Query("SELECT pa FROM PolicyAssign pa WHERE pa.agentId = :agentId AND pa.policyId IN :policyIds")
    Page<PolicyAssign> findAllByAgentIdAndPolicyIds(@Param("agentId") Long agentId, @Param("policyIds") List<Long> policyIds, Pageable pageable);

    // Check if a policy is already assigned to a customer (replicating monolithic functionality)
    @Query("SELECT COUNT(pa) > 0 FROM PolicyAssign pa WHERE pa.customerId = :customerId AND pa.policyId = :policyId")
    boolean existsByCustomerIdAndPolicyId(@Param("customerId") Long customerId, @Param("policyId") Long policyId);

    // Dashboard metrics support - get assignments grouped by agent
    @Query("SELECT pa.agentId, COUNT(DISTINCT pa.customerId), AVG(pa.agentRating) FROM PolicyAssign pa GROUP BY pa.agentId ORDER BY COUNT(DISTINCT pa.customerId) DESC")
    Page<Object[]> findTopAgentMetrics(Pageable pageable);

    // Dashboard metrics support - get assignments for specific agent
    @Query("SELECT pa.customerId, COUNT(pa.policyId), SUM(pa.amountPaid), AVG(pa.agentRating) FROM PolicyAssign pa WHERE pa.agentId = :agentId GROUP BY pa.customerId ORDER BY COUNT(pa.policyId) DESC")
    Page<Object[]> findTopCustomersByAgentId(@Param("agentId") Long agentId, Pageable pageable);

    @Query("SELECT COUNT(DISTINCT pa.customerId) FROM PolicyAssign pa WHERE pa.agentId = :agentId AND pa.policyToDate > CURRENT_DATE")
    Long countDistinctActiveCustomersByAgentId(@Param("agentId") Long agentId);

    @Query("SELECT COUNT(DISTINCT pa.policyId) FROM PolicyAssign pa WHERE pa.customerId = :customerId AND pa.policyToDate > CURRENT_DATE")
    Long countDistinctActivePoliciesByCustomerId(@Param("customerId") Long customerId);

    @Query("SELECT COUNT(DISTINCT pa.customerId) FROM PolicyAssign pa WHERE pa.policyToDate > CURRENT_DATE")
    Long countDistinctActiveCustomers();

    // Agent statistics
    @Query("SELECT COUNT(DISTINCT pa.customerId), SUM(pa.amountPaid), AVG(pa.agentRating) FROM PolicyAssign pa WHERE pa.agentId = :agentId")
    List<Object[]> getAgentBasicStats(@Param("agentId") Long agentId);

    // Admin statistics
    @Query("SELECT SUM(pa.amountPaid), AVG(pa.agentRating) FROM PolicyAssign pa")
    List<Object[]> getAdminBasicStats();

    // Customer statistics
    @Query("SELECT SUM(pa.amountPaid) FROM PolicyAssign pa WHERE pa.customerId = :customerId")
    List<Object[]> getCustomerBasicStats(@Param("customerId") Long customerId);

}
