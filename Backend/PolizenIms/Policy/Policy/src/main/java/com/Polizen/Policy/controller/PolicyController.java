package com.Polizen.Policy.controller;

import com.Polizen.Policy.dto.PolicyDTO;
import com.Polizen.Policy.entity.Policy;
import com.Polizen.Policy.enums.PolicyStatus;
import com.Polizen.Policy.enums.PolicyTypes;
import com.Polizen.Policy.service.PolicyService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/policies")
//@CrossOrigin(origins = "http://localhost:5173")
public class PolicyController {

    private final PolicyService policyService;

    public PolicyController(PolicyService policyService) {
        this.policyService = policyService;
    }

    @PostMapping("/create")
    public ResponseEntity<Policy> createPolicy(@RequestBody PolicyDTO dto) {
        Policy created = policyService.createPolicy(dto);
        return ResponseEntity.ok(created);
    }

    @GetMapping
    public ResponseEntity<List<PolicyDTO>> getAllPolicies() {
        return ResponseEntity.ok(policyService.getAllPolicies());
    }

    @GetMapping("/{id}")
    public ResponseEntity<PolicyDTO> getPolicyById(@PathVariable Long id) {
        PolicyDTO dto = policyService.getPolicyById(id);
        return ResponseEntity.ok(dto);
    }

    @PutMapping("/edit/{id}")
    public ResponseEntity<PolicyDTO> updatePolicy(@PathVariable Long id, @RequestBody PolicyDTO dto) {
        PolicyDTO updated = policyService.updatePolicy(id, dto);
        return ResponseEntity.ok(updated);
    }

    @PatchMapping("/edit/{id}")
    public ResponseEntity<PolicyDTO> patchPolicy(
            @PathVariable Long id,
            @RequestBody Map<String, Object> updates) {
        PolicyDTO updatedPolicy = policyService.patchPolicy(id, updates);
        return ResponseEntity.ok(updatedPolicy);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deletePolicy(@PathVariable Long id) {
        boolean deleted = policyService.deletePolicy(id);
        if (deleted) {
            return ResponseEntity.ok("Policy with ID " + id + " deleted successfully.");
        } else {
            return ResponseEntity.status(404).body("Policy with ID " + id + " not found.");
        }
    }

    @GetMapping("/fetch")
    public ResponseEntity<Page<PolicyDTO>> getPoliciesByType(
            @RequestParam(required = false) String type,
            @RequestParam(defaultValue = "") String q,
            @RequestParam(defaultValue = "") String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "asc") String direction) {

        try {
            PolicyTypes policyType = (type != null && !type.isEmpty()) ? PolicyTypes.valueOf(type.toUpperCase()) : null;
            PolicyStatus policyStatus = (status != null && !status.isEmpty()) ? PolicyStatus.valueOf(status.toUpperCase()) : null;

            Sort sort = direction.equalsIgnoreCase("desc") ?
                    Sort.by(sortBy).descending() :
                    Sort.by(sortBy).ascending();

            Pageable pageable = PageRequest.of(page, size, sort);
            Page<PolicyDTO> policies = policyService.getFindBySearchAndTypesAndStatus(q, policyType, policyStatus, pageable);
            return ResponseEntity.ok(policies);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/search")
    public ResponseEntity<List<PolicyDTO>> searchPoliciesByName(@RequestParam String query) {
        try {
            List<PolicyDTO> policies = policyService.searchPoliciesByName(query);
            return ResponseEntity.ok(policies);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/metrics/admin")
    public ResponseEntity<Map<String, Object>> getAdminMetrics() {
        Map<String, Object> metrics = policyService.getAdminMetrics();
        return ResponseEntity.ok(metrics);
    }
}
