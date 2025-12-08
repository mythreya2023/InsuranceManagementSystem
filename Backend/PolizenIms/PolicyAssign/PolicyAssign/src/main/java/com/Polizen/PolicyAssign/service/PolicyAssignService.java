package com.Polizen.PolicyAssign.service;

import com.Polizen.PolicyAssign.dto.PolicyAssignDTO;
import com.Polizen.PolicyAssign.dto.PolicyAssignDetailsDTO;
import com.Polizen.PolicyAssign.dto.PolicyDTO;
import com.Polizen.PolicyAssign.dto.UserResponseDTO;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public interface PolicyAssignService {
    PolicyAssignDTO createPolicyAssignment(PolicyAssignDTO policyAssignDTO);
    PolicyAssignDTO getPolicyAssignmentById(Long id);
    List<PolicyAssignDTO> getAllPolicyAssignments();
    Page<PolicyAssignDTO> getPolicyAssignmentsByAgent(Long agentId, Pageable pageable);
    Page<PolicyAssignDTO> getPolicyAssignmentsByCustomer(Long customerId, Pageable pageable);
    Page<PolicyAssignDTO> getPolicyAssignmentsByPolicy(Long policyId, Pageable pageable);
    PolicyAssignDTO updatePolicyAssignment(Long id, PolicyAssignDTO policyAssignDTO);
    PolicyAssignDTO patchPolicyAssignment(Long id, Map<String, Object> updates);
    boolean deletePolicyAssignment(Long id);
    List<PolicyAssignDTO> getExpiredPolicies();
    List<PolicyAssignDTO> getPoliciesExpiringWithinDays(int days);
    Double getAverageAgentRating(Long agentId);

    String addPayment(Long id, Double amount);
    PolicyAssignDTO addRating(Long assignId, Long agentId, Float rating);

    // NEW METHODS - Replicating monolithic JOIN functionality with Feign clients
    Page<PolicyDTO> findAllPoliciesByCustomerId(Long customerId, Pageable pageable);
    Page<PolicyAssignDetailsDTO> findAllDetailedPoliciesByCustomerId(Long customerId, Pageable pageable);

    Page<PolicyAssignDetailsDTO> findAllDetailedPoliciesByCustomerIdAndSearch(Long customerId, String searchPattern, Pageable pageable);

    Page<UserResponseDTO> findAllCustomersByAgentId(Long agentId, String searchQuery, Pageable pageable);
    Page<PolicyAssignDTO> findAllByCustomerIdAndPolicySearch(Long customerId, String searchPattern, Pageable pageable);
    boolean existsByCustomerIdAndPolicyId(Long customerId, Long policyId);

    // Dashboard metrics methods
    Page<Object[]> findTopCustomersByAgentId(Long agentId, Pageable pageable);
    Page<Object[]> findTopAgentMetrics(Pageable pageable);
    Long countDistinctActiveCustomersByAgentId(Long agentId);
    Long countDistinctActivePoliciesByCustomerId(Long customerId);
    Long countDistinctActiveCustomers();
    List<Object[]> getAgentStats(Long agentId);
    List<Object[]> getAdminStats();
    List<Object[]> getCustomerStats(Long customerId);
}
