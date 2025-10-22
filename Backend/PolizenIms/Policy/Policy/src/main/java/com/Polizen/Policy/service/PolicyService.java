package com.Polizen.Policy.service;

import com.Polizen.Policy.dto.PolicyDTO;
import com.Polizen.Policy.entity.Policy;
import com.Polizen.Policy.enums.PolicyStatus;
import com.Polizen.Policy.enums.PolicyTypes;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.Map;

public interface PolicyService {
    PolicyDTO getPolicyById(Long id);
    List<PolicyDTO> getAllPolicies();
    Policy createPolicy(PolicyDTO policyDto);
    PolicyDTO updatePolicy(Long id, PolicyDTO policyDto);
    PolicyDTO patchPolicy(Long id, Map<String, Object> updates);
    boolean deletePolicy(Long id);

    Page<PolicyDTO> getFindBySearchAndTypesAndStatus(String searchQuery, PolicyTypes type, PolicyStatus status, Pageable pageable);

    List<PolicyDTO> searchPoliciesByName(String query); // New method for Claims service to search policies by name
    
    Map<String, Object> getAdminMetrics(); // New method for Dashboard service to get policy metrics
}
