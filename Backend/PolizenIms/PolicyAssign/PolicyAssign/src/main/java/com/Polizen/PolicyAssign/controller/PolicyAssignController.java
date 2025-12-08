package com.Polizen.PolicyAssign.controller;

import com.Polizen.PolicyAssign.dto.PolicyAssignDTO;
import com.Polizen.PolicyAssign.dto.PolicyAssignDetailsDTO;
import com.Polizen.PolicyAssign.dto.PolicyDTO;
import com.Polizen.PolicyAssign.dto.UserResponseDTO;
import com.Polizen.PolicyAssign.service.PolicyAssignService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/policyassign")
//@CrossOrigin(origins = "http://localhost:5173")
public class PolicyAssignController {

    @Autowired
    private PolicyAssignService policyAssignService;

    @PostMapping("/assign")
    public ResponseEntity<PolicyAssignDTO> createPolicyAssignment(@RequestBody PolicyAssignDTO policyAssignDTO) {
        PolicyAssignDTO created = policyAssignService.createPolicyAssignment(policyAssignDTO);
        return ResponseEntity.ok(created);
    }

    @PostMapping("/pay/{id}")
    public ResponseEntity<String> payForPolicy(
            @PathVariable Long id,
            @RequestBody String amountD) {
        Double amount = Double.valueOf(amountD);
        String updated = policyAssignService.addPayment(id, amount);
        return ResponseEntity.ok(updated);
    }

    @PostMapping("/rate/{assignId}/{agentId}")
    public ResponseEntity<PolicyAssignDTO> rateAgent(
            @PathVariable Long assignId,
            @PathVariable Long agentId,
            @RequestParam Float rating) {
        PolicyAssignDTO updated = policyAssignService.addRating(assignId, agentId, rating);
        return ResponseEntity.ok(updated);
    }

    @GetMapping
    public ResponseEntity<List<PolicyAssignDTO>> getAllPolicyAssignments() {
        return ResponseEntity.ok(policyAssignService.getAllPolicyAssignments());
    }

    @GetMapping("/{id}")
    public ResponseEntity<PolicyAssignDTO> getPolicyAssignmentById(@PathVariable Long id) {
        PolicyAssignDTO dto = policyAssignService.getPolicyAssignmentById(id);
        return ResponseEntity.ok(dto);
    }

    @GetMapping("/agent/{agentId}")
    public ResponseEntity<Page<PolicyAssignDTO>> getAssignmentsByAgent(
            @PathVariable Long agentId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "assignId") String sortBy,
            @RequestParam(defaultValue = "desc") String direction) {

        Sort sort = direction.equalsIgnoreCase("desc") ?
                Sort.by(sortBy).descending() :
                Sort.by(sortBy).ascending();

        Pageable pageable = PageRequest.of(page, size, sort);
        Page<PolicyAssignDTO> assignments = policyAssignService.getPolicyAssignmentsByAgent(agentId, pageable);
        return ResponseEntity.ok(assignments);
    }

    @GetMapping("/customer/{customerId}")
    public ResponseEntity<Page<PolicyAssignDTO>> getAssignmentsByCustomer(
            @PathVariable Long customerId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "assignId") String sortBy,
            @RequestParam(defaultValue = "desc") String direction) {

        Sort sort = direction.equalsIgnoreCase("desc") ?
                Sort.by(sortBy).descending() :
                Sort.by(sortBy).ascending();

        Pageable pageable = PageRequest.of(page, size, sort);
        Page<PolicyAssignDTO> assignments = policyAssignService.getPolicyAssignmentsByCustomer(customerId, pageable);
        return ResponseEntity.ok(assignments);
    }

    @GetMapping("/policy/{policyId}")
    public ResponseEntity<Page<PolicyAssignDTO>> getAssignmentsByPolicy(
            @PathVariable Long policyId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        Pageable pageable = PageRequest.of(page, size, Sort.by("assignId").descending());
        Page<PolicyAssignDTO> assignments = policyAssignService.getPolicyAssignmentsByPolicy(policyId, pageable);
        return ResponseEntity.ok(assignments);
    }

    @PutMapping("/edit/{id}")
    public ResponseEntity<PolicyAssignDTO> updatePolicyAssignment(@PathVariable Long id, @RequestBody PolicyAssignDTO policyAssignDTO) {
        PolicyAssignDTO updated = policyAssignService.updatePolicyAssignment(id, policyAssignDTO);
        return ResponseEntity.ok(updated);
    }

    @PatchMapping("/edit/{id}")
    public ResponseEntity<PolicyAssignDTO> patchPolicyAssignment(
            @PathVariable Long id,
            @RequestBody Map<String, Object> updates) {
        PolicyAssignDTO updatedAssignment = policyAssignService.patchPolicyAssignment(id, updates);
        return ResponseEntity.ok(updatedAssignment);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deletePolicyAssignment(@PathVariable Long id) {
        boolean deleted = policyAssignService.deletePolicyAssignment(id);
        return deleted ? ResponseEntity.ok("Policy assignment deleted") : ResponseEntity.notFound().build();
    }

    @GetMapping("/expired")
    public ResponseEntity<List<PolicyAssignDTO>> getExpiredPolicies() {
        List<PolicyAssignDTO> expired = policyAssignService.getExpiredPolicies();
        return ResponseEntity.ok(expired);
    }

    @GetMapping("/expiring/{days}")
    public ResponseEntity<List<PolicyAssignDTO>> getPoliciesExpiringWithinDays(@PathVariable int days) {
        List<PolicyAssignDTO> expiring = policyAssignService.getPoliciesExpiringWithinDays(days);
        return ResponseEntity.ok(expiring);
    }

    @GetMapping("/agent/{agentId}/rating")
    public ResponseEntity<Double> getAverageAgentRating(@PathVariable Long agentId) {
        Double rating = policyAssignService.getAverageAgentRating(agentId);
        return ResponseEntity.ok(rating != null ? rating : 0.0);
    }

    // NEW ENDPOINTS - Replicating monolithic JOIN functionality with Feign clients

    // fetching policies assigned to a customer with pagination
    @GetMapping("/policies/{customerId}")
    public ResponseEntity<Page<PolicyDTO>> getPoliciesAssignedToCustomer(
            @PathVariable Long customerId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        Pageable pageable = PageRequest.of(page, size, Sort.by("assignId").descending());
        Page<PolicyDTO> policies = policyAssignService.findAllPoliciesByCustomerId(customerId, pageable);
        return ResponseEntity.ok(policies);
    }

    // fetching detailed policy assignments for a customer with pagination - for customer portal
    @GetMapping("/detailedPolicies/{customerId}")
    public ResponseEntity<Page<PolicyAssignDetailsDTO>> getDetailedPoliciesAssignedToCustomer(
            @PathVariable Long customerId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        Pageable pageable = PageRequest.of(page, size, Sort.by("assignId").descending());
        Page<PolicyAssignDetailsDTO> policies = policyAssignService.findAllDetailedPoliciesByCustomerId(customerId, pageable);
        return ResponseEntity.ok(policies);
    }


    // fetching detailed policy assignments for a customer with pagination and search - for customer portal
    @GetMapping("/detailedPolicies/search/{customerId}")
    public ResponseEntity<Page<PolicyAssignDetailsDTO>> getDetailedPoliciesAssignedToCustomerByPolicySearch(
            @PathVariable Long customerId,
            @RequestParam(defaultValue = "") String q,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        Pageable pageable = PageRequest.of(page, size, Sort.by("assignId").descending());
        Page<PolicyAssignDetailsDTO> policies = policyAssignService.findAllDetailedPoliciesByCustomerIdAndSearch(customerId, q, pageable);
        return ResponseEntity.ok(policies);
    }

    // fetching customers assigned to an agent with optional search query - for agent portal
    @GetMapping("/customers/{agentId}")
    public ResponseEntity<Page<UserResponseDTO>> getCustomersAssignedToAgent(
            @PathVariable Long agentId,
            @RequestParam(defaultValue = "") String q,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        Pageable pageable = PageRequest.of(page, size, Sort.by("id").ascending());
        Page<UserResponseDTO> customers = policyAssignService.findAllCustomersByAgentId(agentId, q, pageable);
        return ResponseEntity.ok(customers);
    }

    @GetMapping("/customer/{customerId}/search")
    public ResponseEntity<Page<PolicyAssignDTO>> searchCustomerAssignmentsByPolicy(
            @PathVariable Long customerId,
            @RequestParam String query,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        Pageable pageable = PageRequest.of(page, size, Sort.by("assignId").descending());
        Page<PolicyAssignDTO> assignments = policyAssignService.findAllByCustomerIdAndPolicySearch(customerId, query, pageable);
        return ResponseEntity.ok(assignments);
    }

    @GetMapping("/exists")
    public ResponseEntity<Boolean> checkPolicyAssignmentExists(
            @RequestParam Long customerId,
            @RequestParam Long policyId) {

        boolean exists = policyAssignService.existsByCustomerIdAndPolicyId(customerId, policyId);
        return ResponseEntity.ok(exists);
    }

    // Dashboard metrics endpoints
    @GetMapping("/metrics/agent/{agentId}/customers")
    public ResponseEntity<Page<Object[]>> getTopCustomersForAgent(
            @PathVariable Long agentId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "5") int size) {

        Pageable pageable = PageRequest.of(page, size);
        Page<Object[]> topCustomers = policyAssignService.findTopCustomersByAgentId(agentId, pageable);
        return ResponseEntity.ok(topCustomers);
    }

    @GetMapping("/metrics/agents/top")
    public ResponseEntity<Page<Object[]>> getTopAgents(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        Pageable pageable = PageRequest.of(page, size);
        Page<Object[]> topAgents = policyAssignService.findTopAgentMetrics(pageable);
        return ResponseEntity.ok(topAgents);
    }

    @GetMapping("/stats/agent/{agentId}")
    public ResponseEntity<List<Object[]>> getAgentStatistics(@PathVariable Long agentId) {
        List<Object[]> stats = policyAssignService.getAgentStats(agentId);
        return ResponseEntity.ok(stats);
    }

    @GetMapping("/stats/admin")
    public ResponseEntity<List<Object[]>> getAdminStatistics() {
        List<Object[]> stats = policyAssignService.getAdminStats();
        return ResponseEntity.ok(stats);
    }

    @GetMapping("/stats/customer/{customerId}")
    public ResponseEntity<List<Object[]>> getCustomerStatistics(@PathVariable Long customerId) {
        List<Object[]> stats = policyAssignService.getCustomerStats(customerId);
        return ResponseEntity.ok(stats);
    }

    @GetMapping("/metrics/active-customers/agent/{agentId}")
    public ResponseEntity<Long> getActiveCustomersCount(@PathVariable Long agentId) {
        Long count = policyAssignService.countDistinctActiveCustomersByAgentId(agentId);
        return ResponseEntity.ok(count);
    }

    @GetMapping("/metrics/active-policies/customer/{customerId}")
    public ResponseEntity<Long> getActivePoliciesCount(@PathVariable Long customerId) {
        Long count = policyAssignService.countDistinctActivePoliciesByCustomerId(customerId);
        return ResponseEntity.ok(count);
    }
}
