package com.Polizen.Policy.service;

import com.Polizen.Policy.client.NotificationClient;
import com.Polizen.Policy.client.UserClient;
import com.Polizen.Policy.dto.NotificationDTO;
import com.Polizen.Policy.dto.PolicyDTO;
import com.Polizen.Policy.entity.Policy;
import com.Polizen.Policy.enums.NotificationType;
import com.Polizen.Policy.enums.PolicyStatus;
import com.Polizen.Policy.enums.PolicyTypes;
import com.Polizen.Policy.repository.PolicyRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class PolicyServiceImpl implements PolicyService {

    @Autowired
    private final PolicyRepository policyRepository;

    @Autowired
    private UserClient userClient;

    @Autowired
    private NotificationClient notificationClient;

    public PolicyServiceImpl(PolicyRepository policyRepository) {
        this.policyRepository = policyRepository;
    }

    private PolicyDTO convertToDTO(Policy policy) {
        PolicyDTO dto = new PolicyDTO();
        dto.setId(policy.getId());
        dto.setPolicyName(policy.getPolicyName());
        dto.setType(policy.getType());
        dto.setCoverageAmount(policy.getCoverageAmount());
        dto.setPremiumAmount(policy.getPremiumAmount());
        dto.setValidityPeriod(policy.getValidityPeriod());
        dto.setBenefits(policy.getBenefits());
        dto.setStatus(policy.getStatus());
        dto.setCreatedDate(policy.getCreatedDate());
        dto.setUpdatedDate(policy.getUpdatedDate());
        return dto;
    }

    private Policy convertToEntity(PolicyDTO dto) {
        Policy policy = new Policy();
        policy.setId(dto.getId());
        policy.setPolicyName(dto.getPolicyName());
        policy.setType(dto.getType());
        policy.setCoverageAmount(dto.getCoverageAmount());
        policy.setPremiumAmount(dto.getPremiumAmount());
        policy.setValidityPeriod(dto.getValidityPeriod());
        policy.setBenefits(dto.getBenefits());
        policy.setStatus(dto.getStatus());
        policy.setCreatedDate(dto.getCreatedDate());
        policy.setUpdatedDate(dto.getUpdatedDate());
        return policy;
    }

    @Override
    public PolicyDTO getPolicyById(Long id) {
        Policy policy = policyRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Policy not found with id: " + id));
        return convertToDTO(policy);
    }

    @Override
    public List<PolicyDTO> getAllPolicies() {
        return policyRepository.findAll().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public Policy createPolicy(PolicyDTO policyDto) {
        policyDto.setCreatedDate(LocalDateTime.now());
        policyDto.setUpdatedDate(LocalDateTime.now());

        // Validate policy type using authoritative enum values
        if (isValidPolicyType(String.valueOf(policyDto.getType()))) {
            throw new RuntimeException("Invalid policy type: " + policyDto.getType());
        }

        // Validate policy status using authoritative enum values
        if (policyDto.getStatus() != null && isValidPolicyStatus(String.valueOf(policyDto.getStatus()))) {
            throw new RuntimeException("Invalid policy status: " + policyDto.getStatus());
        }
        policyDto.setType(PolicyTypes.valueOf(policyDto.getType().toString().toUpperCase()));
        policyDto.setStatus(PolicyStatus.valueOf(policyDto.getStatus().toString().toUpperCase()));
        Policy policy = convertToEntity(policyDto);
        Policy savedPolicy = policyRepository.save(policy);

        // Send notification about new policy creation
        try {
            NotificationDTO notification = new NotificationDTO();
            notification.setNotifyFrom(1L); // System notification
            notification.setNotifyTo("ALL");
            notification.setType(NotificationType.POLICY);
            notification.setMessage("New policy created: " + savedPolicy.getPolicyName());
            notification.setLink("/policies/" + savedPolicy.getId());
            notificationClient.createNotification(notification);
        } catch (Exception e) {
            // Log error but don't fail the policy creation
            System.err.println("Failed to send notification: " + e.getMessage());
        }

        return savedPolicy;
    }

    @Override
    public PolicyDTO updatePolicy(Long id, PolicyDTO policyDto) {
        Policy existing = policyRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Policy not found with id: " + id));
        Policy updated = convertToEntity(policyDto);
        updated.setId(existing.getId());
        return convertToDTO(policyRepository.save(updated));
    }

    @Override
    public PolicyDTO patchPolicy(Long id, Map<String, Object> updates) {
        Policy policy = policyRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Policy not found with id: " + id));

        updates.forEach((key, value) -> {
            switch (key) {
                case "policyName":
                    policy.setPolicyName(value.toString());
                    break;
                case "type":
                    String newType = value.toString();
                    if (isValidPolicyType(newType)) {
                        throw new RuntimeException("Invalid policy type: " + newType);
                    }
                    policy.setType(PolicyTypes.valueOf(newType));
                    break;
                case "coverageAmount":
                    policy.setCoverageAmount(Double.parseDouble(value.toString()));
                    break;
                case "premiumAmount":
                    policy.setPremiumAmount(Double.parseDouble(value.toString()));
                    break;
                case "benefits":
                    policy.setBenefits(value.toString());
                    break;
                case "status":
                    String newStatus = value.toString();
                    if (isValidPolicyStatus(newStatus)) {
                        throw new RuntimeException("Invalid policy status: " + newStatus);
                    }
                    policy.setStatus(PolicyStatus.valueOf(newStatus));
                    break;
                case "validityPeriod":
                    policy.setValidityPeriod(Long.parseLong(value.toString()));
                    break;
                default:
                    break;
            }
        });

        policy.setUpdatedDate(LocalDateTime.now());
        Policy updatedPolicy = policyRepository.save(policy);

        // Send notification about policy update
        try {
            NotificationDTO notification = new NotificationDTO();
            notification.setNotifyFrom(1L); // System notification
            notification.setNotifyTo("ALL");
            notification.setMessage("Policy updated: " + updatedPolicy.getPolicyName());
            notification.setLink("/policies/" + updatedPolicy.getId());
            notificationClient.createNotification(notification);
        } catch (Exception e) {
            System.err.println("Failed to send notification: " + e.getMessage());
        }

        return convertToDTO(updatedPolicy);
    }

    // Internal validation methods for authoritative enum values
    private boolean isValidPolicyType(String type) {
        return type == null || (!type.equals("HEALTH") && !type.equals("LIFE") &&
                !type.equals("AUTO") && !type.equals("HOME") && !type.equals("TRAVEL"));
    }

    private boolean isValidPolicyStatus(String status) {
        return status == null || (!status.equals("ACTIVE") && !status.equals("INACTIVE") &&
                !status.equals("PENDING") && !status.equals("EXPIRED"));
    }

    @Override
    public boolean deletePolicy(Long id) {
        if (policyRepository.existsById(id)) {
            policyRepository.deleteById(id);
            return true;
        }
        return false;
    }

    @Override
    public Page<PolicyDTO> getFindBySearchAndTypesAndStatus(String searchQuery, PolicyTypes type, PolicyStatus status, Pageable pageable) {
        Page<Policy> policyPage = null;
        boolean hasSearch = searchQuery != null && !searchQuery.trim().isEmpty();
        boolean hasType = type != null;
        boolean hasStatus = status != null;

        if (hasSearch) {
            if (hasType && hasStatus) {
                policyPage = policyRepository.findByPolicyNameContainingAndTypeAndStatus(searchQuery, type, status, pageable);
            } else if (hasType) {
                policyPage = policyRepository.findByPolicyNameContainingAndType(searchQuery, type, pageable);
            } else if (hasStatus) {
                policyPage = policyRepository.findByPolicyNameContainingAndStatus(searchQuery, status, pageable);
            } else {
                policyPage = policyRepository.findByPolicyNameContaining(searchQuery, pageable);
            }
        } else {
            if (hasType && hasStatus) {
                policyPage = policyRepository.findByStatusAndType(status, type, pageable);
            } else if (hasType) {
                policyPage = policyRepository.findByType(type, pageable);
            } else if (hasStatus) {
                policyPage = policyRepository.findByStatus(status, pageable);
            } else {
                policyPage = policyRepository.findAll(pageable);
            }
        }
        if (policyPage == null) {
            throw new IllegalStateException("No repository method matched the given parameters.");
        }
        return policyPage.map(this::convertToDTO);
    }

    @Override
    public List<PolicyDTO> searchPoliciesByName(String query) {
        try {
            List<Policy> policies = policyRepository.findByPolicyName(query, Pageable.unpaged());
            return policies.stream().map(this::convertToDTO).collect(Collectors.toList());
        }catch (Exception e){
            throw new RuntimeException("Searched policies not found. " + e.getMessage());
        }
    }

    @Override
    public Map<String, Object> getAdminMetrics() {
        long totalPolicies = policyRepository.count();
        long activePolicies = policyRepository.countByStatus(PolicyStatus.ACTIVE);
        
        Map<String, Object> metrics = new HashMap<>();
        metrics.put("totalPolicies", totalPolicies);
        metrics.put("activePolicies", activePolicies);
        return metrics;
    }
}
