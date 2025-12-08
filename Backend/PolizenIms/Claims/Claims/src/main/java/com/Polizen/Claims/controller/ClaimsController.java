package com.Polizen.Claims.controller;

import com.Polizen.Claims.dto.ClaimDTO;
import com.Polizen.Claims.dto.ClaimDisplayDTO;
import com.Polizen.Claims.enums.ClaimStatus;
import com.Polizen.Claims.service.ClaimsService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/claims")
//@CrossOrigin(origins = "http://localhost:5173")
public class ClaimsController {

    private final ClaimsService service;

    public ClaimsController(ClaimsService service) {
        this.service = service;
    }

    @PostMapping(value = "/create", consumes = {"multipart/form-data"})
    public ResponseEntity<String> createClaim(
            @RequestParam Long customerId,
            @RequestParam Long policyId,
            @RequestParam Long agentId,
            @RequestParam Long claimAmount,
            @RequestParam String claimReason,
            @RequestParam String dateFilled,
            @RequestParam String status,
            @RequestParam(required = false) List<MultipartFile> files) throws IOException {

        ClaimDTO dto = new ClaimDTO();
        dto.setCustomerId(customerId);
        dto.setPolicyId(policyId);
        dto.setAgentId(agentId);
        dto.setClaimAmount(claimAmount);
        dto.setClaimReason(claimReason);
        dto.setDateFilled(LocalDateTime.now());
        dto.setStatus(ClaimStatus.valueOf(status));

        String created = service.createClaim(dto, files);
        return ResponseEntity.ok(created);
    }

    @PostMapping(value = "/create", consumes = {"application/json"})
    public ResponseEntity<String> createClaimJson(@RequestBody ClaimDTO dto) throws IOException {
        if (dto.getStatus() == null) {
            dto.setStatus(ClaimStatus.PENDING);
        }
        if (dto.getDateFilled() == null) {
            dto.setDateFilled(LocalDateTime.now());
        }
        String created = service.createClaim(dto, null);
        return ResponseEntity.ok(created);
    }

    @GetMapping("/{pid}")
    public ResponseEntity<List<ClaimDisplayDTO>> getClaimByIdCoA(
            @PathVariable Long pid,
            @RequestParam Long id,
            @RequestParam String coa) {
        List<ClaimDisplayDTO> claimDTO = service.getClaimByIdCoA(id, coa, pid);
        return ResponseEntity.ok(claimDTO);
    }

    @PutMapping("/statusUpdate/{id}")
    public ResponseEntity<String> changeClaimStatus(
            @PathVariable Long id,
            @RequestBody(required = false) String data,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) Long userId) {
        try {
            String finalStatus;
            Long finalUserId;
            if (data != null && !data.isBlank()) {
                String s = data.split(",")[0].trim();
                finalStatus = s;
                finalUserId = Long.parseLong(data.split(",")[1]);
            } else {
                if (status == null || userId == null) {
                    return ResponseEntity.badRequest().build();
                }
                finalStatus = status;
                finalUserId = userId;
            }
            String updated = service.changeClaimStatus(id, ClaimStatus.valueOf(finalStatus.toUpperCase()), finalUserId);
            return ResponseEntity.ok(updated);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @PutMapping("/statusUpdate")
    public ResponseEntity<String> changeClaimStatusQuery(
            @RequestParam Long id,
            @RequestParam String status,
            @RequestParam Long userId) {
        try {
            String updated = service.changeClaimStatus(id, ClaimStatus.valueOf(status.toUpperCase()), userId);
            return ResponseEntity.ok(updated);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/role/{role}")
    public ResponseEntity<Page<ClaimDisplayDTO>> getAllClaimsByIDsAndStatus(
            @PathVariable String role,
            @RequestParam(defaultValue = "") String q,
            @RequestParam(required = false) Long pid,
            @RequestParam(defaultValue = "") String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "asc") String direction) {

        try{
            Sort sort = direction.equalsIgnoreCase("desc") ?
                    Sort.by(sortBy).descending() :
                    Sort.by(sortBy).ascending();

            Pageable pageable = PageRequest.of(page, size, sort);
            return ResponseEntity.ok(service.getClaimsByIdsAndStatus(q, pid, role, status,pageable));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteClaim(@PathVariable Long id) {
        boolean deleted = service.deleteClaim(id);
        return deleted ? ResponseEntity.ok("Claim deleted") : ResponseEntity.notFound().build();
    }

    @GetMapping("/metrics/summary")
    public ResponseEntity<Map<String, Object>> getGlobalSummary() {
        Map<String, Object> summary = service.getGlobalSummary();
        return ResponseEntity.ok(summary);
    }

    @GetMapping("/metrics/agent/{agentId}/summary")
    public ResponseEntity<Map<String, Object>> getAgentSummary(@PathVariable Long agentId) {
        Map<String, Object> summary = service.getAgentSummary(agentId);
        return ResponseEntity.ok(summary);
    }

    @GetMapping("/metrics/customer/{customerId}/summary")
    public ResponseEntity<Map<String, Object>> getCustomerSummary(@PathVariable Long customerId) {
        Map<String, Object> summary = service.getCustomerSummary(customerId);
        return ResponseEntity.ok(summary);
    }
} 