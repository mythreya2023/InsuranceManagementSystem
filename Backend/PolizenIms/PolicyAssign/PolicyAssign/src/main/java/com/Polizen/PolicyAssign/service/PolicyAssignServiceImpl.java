package com.Polizen.PolicyAssign.service;

import com.Polizen.PolicyAssign.client.PolicyClient;
import com.Polizen.PolicyAssign.client.UserClient;
import com.Polizen.PolicyAssign.client.UserEnumClient;
import com.Polizen.PolicyAssign.client.PolicyEnumClient;
import com.Polizen.PolicyAssign.client.PaymentEnumClient;
import com.Polizen.PolicyAssign.dto.PolicyAssignDTO;
import com.Polizen.PolicyAssign.dto.PolicyAssignDetailsDTO;
import com.Polizen.PolicyAssign.dto.PolicyDTO;
import com.Polizen.PolicyAssign.dto.UserResponseDTO;
import com.Polizen.PolicyAssign.entity.PolicyAssign;
import com.Polizen.PolicyAssign.enums.PaymentPeriodType;
import com.Polizen.PolicyAssign.repository.PolicyAssignRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class PolicyAssignServiceImpl implements PolicyAssignService {

    @Autowired
    private PolicyAssignRepository policyAssignRepository;

    @Autowired
    private UserClient userClient;

    @Autowired
    private PolicyClient policyClient;

    @Autowired
    private UserEnumClient userEnumClient;

    @Autowired
    private PolicyEnumClient policyEnumClient;

    @Autowired
    private PaymentEnumClient paymentEnumClient;

    private PolicyAssignDTO convertToDTO(PolicyAssign policyAssign) {
        PolicyAssignDTO dto = new PolicyAssignDTO();
        dto.setAssignId(policyAssign.getAssignId());
        dto.setAgentId(policyAssign.getAgentId());
        dto.setCustomerId(policyAssign.getCustomerId());
        dto.setPolicyId(policyAssign.getPolicyId());
        dto.setAgentRating(policyAssign.getAgentRating());
        dto.setAmountPaid(policyAssign.getAmountPaid());
        dto.setLastPaid(policyAssign.getLastPaid());
        dto.setPolicyFromDate(policyAssign.getPolicyFromDate());
        dto.setPolicyToDate(policyAssign.getPolicyToDate());
        dto.setPaymentPeriodType(policyAssign.getPaymentPeriodType());
        return dto;
    }

    private PolicyAssign convertToEntity(PolicyAssignDTO dto) {
        PolicyAssign policyAssign = new PolicyAssign();
        policyAssign.setAssignId(dto.getAssignId());
        policyAssign.setAgentId(dto.getAgentId());
        policyAssign.setCustomerId(dto.getCustomerId());
        policyAssign.setPolicyId(dto.getPolicyId());
        policyAssign.setAgentRating(dto.getAgentRating());
        policyAssign.setAmountPaid(dto.getAmountPaid());
        policyAssign.setLastPaid(dto.getLastPaid());
        policyAssign.setPolicyFromDate(dto.getPolicyFromDate());
        policyAssign.setPolicyToDate(dto.getPolicyToDate());
        policyAssign.setPaymentPeriodType(dto.getPaymentPeriodType());
        return policyAssign;
    }

    @Override
    public PolicyAssignDTO createPolicyAssignment(PolicyAssignDTO policyAssignDTO) {
        // Validate agent, customer, and policy exist using Feign clients
        try {
            UserResponseDTO agent = userClient.getUserById(policyAssignDTO.getAgentId());
            UserResponseDTO customer = userClient.getUserById(policyAssignDTO.getCustomerId());
            PolicyDTO policy = policyClient.getPolicyById(policyAssignDTO.getPolicyId());

            // Validate user roles using real enum data from Users service
            if (!userEnumClient.validateUserRole("AGENT") || !"AGENT".equals(agent.getRole())) {
                throw new RuntimeException("User with ID " + policyAssignDTO.getAgentId() + " is not an agent");
            }
            if (!userEnumClient.validateUserRole("CUSTOMER") || !"CUSTOMER".equals(customer.getRole())) {
                throw new RuntimeException("User with ID " + policyAssignDTO.getCustomerId() + " is not a customer");
            }

            // Validate policy status using real enum data from Policy service
//            policyEnumClient.validatePolicyStatus("ACTIVE");
//            throw new RuntimeException("Policy with ID " + policyAssignDTO.getPolicyId() + " is not active");

            // Validate payment period type using real enum data from PolicyAssign service

            if (existsByCustomerIdAndPolicyId(policyAssignDTO.getCustomerId(), policyAssignDTO.getPolicyId())) {
                throw new RuntimeException("Policy already assigned to customer");
            }
            if (!paymentEnumClient.validatePaymentPeriodType(policyAssignDTO.getPaymentPeriodType().name())) {
                throw new RuntimeException("Invalid payment period type: " + policyAssignDTO.getPaymentPeriodType());
            }

            PolicyAssign policyAssign = convertToEntity(policyAssignDTO);
            policyAssign.setIsActive(true);
            policyAssign.setPolicyFromDate(LocalDateTime.now());
            policyAssign.setLastPaid(LocalDateTime.now());
            policyAssign.setPolicyToDate(LocalDateTime.now().plusYears(policy.getValidityPeriod()));
            PolicyAssign savedAssignment = policyAssignRepository.save(policyAssign);
            return convertToDTO(savedAssignment);

        } catch (Exception e) {
            throw new IllegalArgumentException(e.getMessage());
        }

    }

    @Override
    public PolicyAssignDTO getPolicyAssignmentById(Long id) {
        PolicyAssign policyAssign = policyAssignRepository.findByAssignId(id);
        return convertToDTO(policyAssign);
    }

    @Override
    public List<PolicyAssignDTO> getAllPolicyAssignments() {
        return policyAssignRepository.findAll().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public Page<PolicyAssignDTO> getPolicyAssignmentsByAgent(Long agentId, Pageable pageable) {
        Page<PolicyAssign> assignmentPage = policyAssignRepository.findByAgentId(agentId, pageable);
        return assignmentPage.map(this::convertToDTO);
    }

    @Override
    public Page<PolicyAssignDTO> getPolicyAssignmentsByCustomer(Long customerId, Pageable pageable) {
        Page<PolicyAssign> assignmentPage = policyAssignRepository.findByCustomerId(customerId, pageable);
        return assignmentPage.map(this::convertToDTO);
    }

    @Override
    public Page<PolicyAssignDTO> getPolicyAssignmentsByPolicy(Long policyId, Pageable pageable) {
        Page<PolicyAssign> assignmentPage = policyAssignRepository.findByPolicyId(policyId, pageable);
        return assignmentPage.map(this::convertToDTO);
    }

    @Override
    public PolicyAssignDTO updatePolicyAssignment(Long id, PolicyAssignDTO policyAssignDTO) {
        PolicyAssign existing = policyAssignRepository.findByAssignId(id);
        PolicyAssign updated = convertToEntity(policyAssignDTO);
        updated.setAssignId(existing.getAssignId());

        PolicyAssign savedAssignment = policyAssignRepository.save(updated);
        return convertToDTO(savedAssignment);
    }

    @Override
    public PolicyAssignDTO patchPolicyAssignment(Long id, Map<String, Object> updates) {
        PolicyAssign policyAssign = policyAssignRepository.findByAssignId(id);
        updates.forEach((key, value) -> {
            switch (key) {
                case "agentRating":
                    policyAssign.setAgentRating(Float.parseFloat(value.toString()));
                    break;
                case "amountPaid":
                    policyAssign.setAmountPaid(Double.valueOf(value.toString()));
                    break;
                case "lastPaid":
                    policyAssign.setLastPaid(LocalDateTime.parse(value.toString()));
                    break;
                case "policyFromDate":
                    policyAssign.setPolicyFromDate(LocalDateTime.parse(value.toString()));
                    break;
                case "policyToDate":
                    policyAssign.setPolicyToDate(LocalDateTime.parse(value.toString()));
                    break;
                case "paymentPeriodType":
                    String newPaymentType = value.toString();
                    // Validate payment period type using real enum data from PolicyAssign service
                    if (!paymentEnumClient.validatePaymentPeriodType(newPaymentType)) {
                        throw new RuntimeException("Invalid payment period type: " + newPaymentType);
                    }
                    policyAssign.setPaymentPeriodType(PaymentPeriodType.valueOf(newPaymentType.toUpperCase()));
                    break;
                default:
                    break;
            }
        });

        PolicyAssign updatedAssignment = policyAssignRepository.save(policyAssign);
        return convertToDTO(updatedAssignment);
    }

    @Override
    public boolean deletePolicyAssignment(Long id) {
        if (policyAssignRepository.existsById(id)) {
            policyAssignRepository.deleteById(id);
            return true;
        }
        return false;
    }

    @Override
    public List<PolicyAssignDTO> getExpiredPolicies() {
        List<PolicyAssign> expiredPolicies = policyAssignRepository.findExpiredPolicies(LocalDateTime.now());
        return expiredPolicies.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public List<PolicyAssignDTO> getPoliciesExpiringWithinDays(int days) {
        LocalDateTime startDate = LocalDateTime.now();
        LocalDateTime endDate = startDate.plusDays(days);
        List<PolicyAssign> expiringPolicies = policyAssignRepository.findPoliciesExpiringBetween(startDate, endDate);
        return expiringPolicies.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public Double getAverageAgentRating(Long agentId) {
        return policyAssignRepository.getAverageRatingForAgent(agentId);
    }

    // NEW METHODS - Replicating monolithic JOIN functionality with Feign clients

    @Override
    public Page<PolicyDTO> findAllPoliciesByCustomerId(Long customerId, Pageable pageable) {
        // Monolithic: SELECT p FROM PolicyAssign pa JOIN Policy p ON p.id = pa.policyId WHERE pa.customerId = :customerId
        // Microservices: Get policy assignments first, then fetch policy details via Feign client

        Page<PolicyAssign> assignments = policyAssignRepository.findByCustomerId(customerId, pageable);

        return assignments.map(assignment -> {
            try {
                return policyClient.getPolicyById(assignment.getPolicyId());
            } catch (Exception e) {
                System.err.println("Failed to fetch policy " + assignment.getPolicyId() + ": " + e.getMessage());
                // Return a minimal policy DTO with just the ID if service is unavailable
                PolicyDTO fallback = new PolicyDTO();
                fallback.setId(assignment.getPolicyId());
                fallback.setPolicyName("Policy service unavailable");
                return fallback;
            }
        });
    }

    @Override
    public Page<PolicyAssignDetailsDTO> findAllDetailedPoliciesByCustomerId(Long customerId, Pageable pageable) {
        Page<PolicyAssign> assignments = policyAssignRepository.findByCustomerId(customerId, pageable);

        return assignments.map(assignment -> {
            try {
                return convertToDetailsDTO(assignment);

            } catch (Exception e) {
                System.err.println("Failed to fetch policy " + assignment.getPolicyId() + ": " + e.getMessage());
                // Return a minimal policy DTO with just the ID if service is unavailable
                //                fallback.setId(assignment.getPolicyId());
//                fallback.setPolicy("Policy service unavailable");
                return new PolicyAssignDetailsDTO();
            }
        });
    }

    @Override
    public Page<PolicyAssignDetailsDTO> findAllDetailedPoliciesByCustomerIdAndSearch(Long customerId, String searchPattern, Pageable pageable) {
        // Monolithic: JOIN with Policy to search by policy name/type
        // Microservices: Get matching policies first, then filter assignments

        try {
            List<PolicyDTO> matchingPolicies = policyClient.searchPoliciesByName(searchPattern);
            List<Long> policyIds = matchingPolicies.stream()
                    .map(PolicyDTO::getId)
                    .collect(Collectors.toList());

            if (policyIds.isEmpty()) {
                policyIds.add(-1L); // Dummy ID to prevent empty IN clause
            }

            Page<PolicyAssign> assignments = policyAssignRepository.findAllByCustomerIdAndPolicyIds(customerId, policyIds, pageable);
            return assignments.map(this::convertToDetailsDTO);

        } catch (Exception e) {
            System.err.println("Policy search failed: " + e.getMessage());
            // Fallback to basic customer assignments
            Page<PolicyAssign> assignments = policyAssignRepository.findByCustomerId(customerId, pageable);
            return assignments.map(this::convertToDetailsDTO);
        }
    }

    private PolicyAssignDetailsDTO convertToDetailsDTO(PolicyAssign assignment) {
        PolicyAssignDetailsDTO pa = new PolicyAssignDetailsDTO();
        PolicyDTO p = policyClient.getPolicyById(assignment.getPolicyId());
        UserResponseDTO agent = userClient.getUserById(assignment.getAgentId());

        pa.setAssignId(assignment.getAssignId());
        pa.setPolicy(p);
        pa.setAgentId(agent.getId());
        pa.setAgentName(agent.getName());
        pa.setAgentPhoto(agent.getPhoto());
        pa.setCustomerId(assignment.getCustomerId());
        pa.setAgentRating(assignment.getAgentRating());
        pa.setAmountPaid(assignment.getAmountPaid());
        pa.setLastPaid(assignment.getLastPaid());
        pa.setPolicyFromDate(assignment.getPolicyFromDate());
        pa.setPolicyToDate(assignment.getPolicyToDate());
        pa.setPaymentPeriodType(assignment.getPaymentPeriodType());

        return pa;
    }

    @Override
    public Page<UserResponseDTO> findAllCustomersByAgentId(Long agentId, String searchQuery, Pageable pageable) {
        // Monolithic: SELECT DISTINCT u FROM PolicyAssign pa JOIN User u ON u.id = pa.customerId WHERE pa.agentId = :agentId AND (LOWER(u.name) LIKE ...)
        // Microservices: Get unique customer IDs first, then fetch user details via Feign client with filtering

        Page<PolicyAssign> assignments = policyAssignRepository.findByAgentId(agentId, pageable);
        List<Long> customerIds = assignments.stream()
                .map(PolicyAssign::getCustomerId)
                .distinct()
                .toList();

        List<UserResponseDTO> customers = customerIds.stream()
                .map(customerId -> {
                    try {
                        UserResponseDTO user = userClient.getUserById(customerId);
                        // Apply search filter locally since microservices can't do JOIN filtering
                        if (searchQuery == null || searchQuery.isEmpty() ||
                                user.getName().toLowerCase().contains(searchQuery.toLowerCase()) ||
                                user.getEmail().toLowerCase().contains(searchQuery.toLowerCase())) {
                            return user;
                        }
                        return null;
                    } catch (Exception e) {
                        System.err.println("Failed to fetch customer " + customerId + ": " + e.getMessage());
                        return null;
                    }
                })
                .filter(Objects::nonNull)
                .collect(Collectors.toList());

        // Convert to Page manually (simplified pagination)
        int start = (int) pageable.getOffset();
        int end = Math.min((start + pageable.getPageSize()), customers.size());
        List<UserResponseDTO> pageContent = customers.subList(start, end);

        return new PageImpl<>(pageContent, pageable, customers.size());
    }

    @Override
    public Page<PolicyAssignDTO> findAllByCustomerIdAndPolicySearch(Long customerId, String searchPattern, Pageable pageable) {
        // Monolithic: JOIN with Policy to search by policy name/type
        // Microservices: Get matching policies first, then filter assignments

        try {
            List<PolicyDTO> matchingPolicies = policyClient.searchPoliciesByName(searchPattern);
            List<Long> policyIds = matchingPolicies.stream()
                    .map(PolicyDTO::getId)
                    .collect(Collectors.toList());

            if (policyIds.isEmpty()) {
                policyIds.add(-1L); // Dummy ID to prevent empty IN clause
            }

            Page<PolicyAssign> assignments = policyAssignRepository.findAllByCustomerIdAndPolicyIds(customerId, policyIds, pageable);
            return assignments.map(this::convertToDTO);

        } catch (Exception e) {
            System.err.println("Policy search failed: " + e.getMessage());
            // Fallback to basic customer assignments
            Page<PolicyAssign> assignments = policyAssignRepository.findByCustomerId(customerId, pageable);
            return assignments.map(this::convertToDTO);
        }
    }

    @Override
    public boolean existsByCustomerIdAndPolicyId(Long customerId, Long policyId) {
        return policyAssignRepository.existsByCustomerIdAndPolicyId(customerId, policyId);
    }

    // Dashboard metrics methods with Feign client integration

    @Override
    public List<Object[]> getAgentStats(Long agentId) {
        List<Object[]> basicStats = policyAssignRepository.getAgentBasicStats(agentId);
        List<PolicyAssign> assignments = policyAssignRepository.findByAgentId(agentId, Pageable.unpaged()).getContent();

        double totalCoverageAmount = 0;
        double totalPremiumAmount = 0;
        int policyCount = 0;

        for (PolicyAssign assignment : assignments) {
            try {
                PolicyDTO policy = policyClient.getPolicyById(assignment.getPolicyId());
                totalCoverageAmount += policy.getCoverageAmount() != null ? policy.getCoverageAmount() : 0;
                totalPremiumAmount += policy.getPremiumAmount() != null ? policy.getPremiumAmount() : 0;
                policyCount++;
            } catch (Exception e) {
                System.err.println("Failed to fetch policy " + assignment.getPolicyId() + ": " + e.getMessage());
            }
        }

        if (!basicStats.isEmpty()) {
            Object[] stats = basicStats.getFirst();
            Object[] row = new Object[]{
                    stats[0], // customer count
                    stats[1], // amount paid
                    stats[2], // agent rating
                    totalCoverageAmount,
                    totalPremiumAmount,
                    policyCount > 0 ? totalPremiumAmount / policyCount : 0,
                    policyCount > 0 ? totalCoverageAmount / policyCount : 0
            };
            List<Object[]> result = new ArrayList<>(1);
            result.add(row);
            return result;
        }
        return Collections.emptyList();
    }

    @Override
    public List<Object[]> getAdminStats() {
        List<Object[]> basicStats = policyAssignRepository.getAdminBasicStats();
        List<PolicyAssign> allAssignments = policyAssignRepository.findAll();

        double totalCoverageAmount = 0;
        double totalPremiumAmount = 0;
        int policyCount = 0;

        for (PolicyAssign assignment : allAssignments) {
            try {
                PolicyDTO policy = policyClient.getPolicyById(assignment.getPolicyId());
                totalCoverageAmount += policy.getCoverageAmount() != null ? policy.getCoverageAmount() : 0;
                totalPremiumAmount += policy.getPremiumAmount() != null ? policy.getPremiumAmount() : 0;
                policyCount++;
            } catch (Exception e) {
                System.err.println("Failed to fetch policy " + assignment.getPolicyId() + ": " + e.getMessage());
            }
        }

        if (!basicStats.isEmpty()) {
            Object[] stats = basicStats.getFirst();
            Object[] row = new Object[]{
                    stats[0], // amount paid
                    stats[1], // agent rating
                    totalCoverageAmount,
                    totalPremiumAmount,
                    policyCount > 0 ? totalPremiumAmount / policyCount : 0,
                    policyCount > 0 ? totalCoverageAmount / policyCount : 0
            };
            List<Object[]> result = new ArrayList<>(1);
            result.add(row);
            return result;
        }
        return Collections.emptyList();
    }

    @Override
    public List<Object[]> getCustomerStats(Long customerId) {
        List<Object[]> basicStats = policyAssignRepository.getCustomerBasicStats(customerId);
        List<PolicyAssign> assignments = policyAssignRepository.findByCustomerId(customerId, Pageable.unpaged()).getContent();

        double totalCoverageAmount = 0;
        double totalPremiumAmount = 0;

        for (PolicyAssign assignment : assignments) {
            try {
                PolicyDTO policy = policyClient.getPolicyById(assignment.getPolicyId());
                totalCoverageAmount += policy.getCoverageAmount() != null ? policy.getCoverageAmount() : 0;
                totalPremiumAmount += policy.getPremiumAmount() != null ? policy.getPremiumAmount() : 0;
            } catch (Exception e) {
                System.err.println("Failed to fetch policy " + assignment.getPolicyId() + ": " + e.getMessage());
            }
        }

        if (!basicStats.isEmpty()) {
            Object[] stats = basicStats.getFirst();
            Object[] row = new Object[]{
                    stats[0], // amount paid
                    totalCoverageAmount,
                    totalPremiumAmount
            };
            List<Object[]> result = new ArrayList<>(1);
            result.add(row);
            return result;
        }
        return Collections.emptyList();
    }
    @Override
    public Page<Object[]> findTopCustomersByAgentId(Long agentId, Pageable pageable) {
        // Use the existing repository method that groups by customer
        return policyAssignRepository.findTopCustomersByAgentId(agentId, pageable);
    }

    @Override
    public Page<Object[]> findTopAgentMetrics(Pageable pageable) {
        // Use the existing repository method that groups by agent
        return policyAssignRepository.findTopAgentMetrics(pageable);
    }

    @Override
    public Long countDistinctActiveCustomersByAgentId(Long agentId) {
        return policyAssignRepository.countDistinctActiveCustomersByAgentId(agentId);
    }

    @Override
    public Long countDistinctActivePoliciesByCustomerId(Long customerId) {
        return policyAssignRepository.countDistinctActivePoliciesByCustomerId(customerId);
    }

    @Override
    public Long countDistinctActiveCustomers() {
        return policyAssignRepository.countDistinctActiveCustomers();
    }

    @Override
    public String addPayment(Long policyAssignId, Double newAmountPaid) {
        PolicyAssign assign = policyAssignRepository.findByAssignId(policyAssignId);

        LocalDateTime now = LocalDateTime.now();
        LocalDateTime lastPaid = assign.getLastPaid();
        LocalDateTime policyToDate = assign.getPolicyToDate();

        int periodDays = switch (assign.getPaymentPeriodType()) {
            case MONTHLY -> 30;
            case QUARTERLY -> 90;
            case HALF_YEARLY -> 180;
            case YEARLY -> 365;
            default -> throw new IllegalArgumentException("Unknown payment period type");
        };

        LocalDateTime nextDueDate = lastPaid.plusDays(periodDays);

        if (now.isBefore(nextDueDate)) {
            return "Payment period not reached yet.";
        }
        if (now.isAfter(policyToDate)) {
            return "Policy expired. Cannot pay.";
        }

        assign.setAmountPaid(assign.getAmountPaid() + newAmountPaid);
        assign.setLastPaid(now);
        policyAssignRepository.save(assign);

        return "Payment successful. Amount paid updated.";
    }

    @Override
    public PolicyAssignDTO addRating(Long assignId, Long agentId, Float rating) {
        if (rating == null || rating < 0.0f || rating > 5.0f) {
            throw new IllegalArgumentException("Rating must be between 0.0 and 5.0");
        }
        PolicyAssign assignment = policyAssignRepository.findByAssignId(assignId);
        if (!assignment.getAgentId().equals(agentId)) {
            throw new RuntimeException("Agent id does not match assignment");
        }
        assignment.setAgentRating(rating);
        PolicyAssign saved = policyAssignRepository.save(assignment);
        return convertToDTO(saved);
    }
}
