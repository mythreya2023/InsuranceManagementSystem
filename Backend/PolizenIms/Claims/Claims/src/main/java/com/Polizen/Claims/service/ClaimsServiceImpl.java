package com.Polizen.Claims.service;

import com.Polizen.Claims.client.NotificationClient;
import com.Polizen.Claims.client.PolicyClient;
import com.Polizen.Claims.client.UserClient;
import com.Polizen.Claims.dto.ClaimDTO;
import com.Polizen.Claims.dto.ClaimDisplayDTO;
import com.Polizen.Claims.dto.NotificationDTO;
import com.Polizen.Claims.entity.Claim;
import com.Polizen.Claims.enums.ClaimStatus;
import com.Polizen.Claims.enums.NotificationType;
import com.Polizen.Claims.repository.ClaimsRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;

@Service
public class ClaimsServiceImpl implements ClaimsService {

    // constructor-injected final dependency
    private final ClaimsRepository claimsRepository;

    @Autowired
    private UserClient userClient;

    @Autowired
    private PolicyClient policyClient;

    @Autowired
    private NotificationClient notificationClient;

    // initialized in constructor, no autowiring needed
    private final Path docsLocation;

    public ClaimsServiceImpl(ClaimsRepository claimsRepository,
                             @Value("${claims.supporting-docs-dir:uploads/supportingDocs}") String docsDir) {
        this.claimsRepository = claimsRepository;
        this.docsLocation = Paths.get(docsDir).toAbsolutePath().normalize();
        try {
            Files.createDirectories(this.docsLocation);
        } catch (IOException e) {
            throw new RuntimeException("Could not create directory for supporting docs: " + docsLocation, e);
        }
    }

    private ClaimDTO convertToDTO(Claim claim) {
        ClaimDTO dto = new ClaimDTO();
        dto.setId(claim.getId());
        dto.setCustomerId(claim.getCustomerId());
        dto.setPolicyId(claim.getPolicyId());
        dto.setAgentId(claim.getAgentId());
        dto.setClaimAmount(claim.getClaimAmount());
        dto.setClaimReason(claim.getClaimReason());
        dto.setSupportingDocs(claim.getSupportingDocs());
        dto.setDateFilled(claim.getDateFilled());
        dto.setStatus(claim.getStatus());
        dto.setDateStatusChanged(claim.getDateStatusChanged());
        return dto;
    }

    private ClaimDisplayDTO convertToDisplayDTO(Claim claim) {
        ClaimDisplayDTO dto = new ClaimDisplayDTO();
        dto.setId(claim.getId());
        dto.setCustomer(userClient.getUserById(claim.getCustomerId()));
        dto.setPolicy(policyClient.getPolicyById(claim.getPolicyId()));
        dto.setAgent(userClient.getUserById(claim.getAgentId()));
        dto.setClaimAmount(claim.getClaimAmount());
        dto.setClaimReason(claim.getClaimReason());
        dto.setSupportingDocs(claim.getSupportingDocs());
        dto.setDateFilled(claim.getDateFilled());
        dto.setStatus(claim.getStatus());
        dto.setDateStatusChanged(claim.getDateStatusChanged());
        return dto;
    }

    private Claim convertToEntity(ClaimDTO dto) {
        Claim claim = new Claim();
        claim.setId(dto.getId());
        claim.setCustomerId(dto.getCustomerId());
        claim.setPolicyId(dto.getPolicyId());
        claim.setAgentId(dto.getAgentId());
        claim.setClaimAmount(dto.getClaimAmount());
        claim.setClaimReason(dto.getClaimReason());
        claim.setSupportingDocs(dto.getSupportingDocs());
        claim.setDateFilled(dto.getDateFilled());
        claim.setStatus(dto.getStatus());
        claim.setDateStatusChanged(dto.getDateStatusChanged());
        return claim;
    }

    @Override
    public String createClaim(ClaimDTO claimDTO, List<MultipartFile> files) throws IOException {
        boolean exists = claimsRepository.existsByPolicyIdAndCustomerIdAndAgentId(
                claimDTO.getPolicyId(), claimDTO.getCustomerId(), claimDTO.getAgentId());
        if (exists) {
            return "Claim already exists for this policy.";
        }

        StringBuilder fileNames = new StringBuilder();
        if (files != null) {
            for (MultipartFile file : files) {
                if (file.isEmpty()) continue;
                String original = StringUtils.cleanPath(Objects.requireNonNull(file.getOriginalFilename()));
                String safeName = original.replaceAll("[\\s]+", "_");
                String storedName = System.currentTimeMillis() + "_" + safeName;
                Path target = docsLocation.resolve(storedName).normalize();

                if (!target.getParent().equals(docsLocation)) {
                    throw new SecurityException("Invalid file path.");
                }

                Files.copy(file.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);
                if (!fileNames.isEmpty()) fileNames.append(",");
                fileNames.append(storedName);
            }
        }

        claimDTO.setSupportingDocs(fileNames.toString());
        if (claimDTO.getDateFilled() == null) {
            claimDTO.setDateFilled(LocalDateTime.now());
        }
        claimDTO.setDateStatusChanged(LocalDateTime.now());
        Claim claim = convertToEntity(claimDTO);
        Claim savedClaim = claimsRepository.save(claim);

        // Send notification about new policy creation
        try {
            NotificationDTO notification = new NotificationDTO();
            notification.setNotifyFrom(claim.getCustomerId()); // System notification
            notification.setNotifyTo("1");
            notification.setType(NotificationType.POLICY);
            notification.setMessage("New claim created with id: "+savedClaim.getId());
            notification.setLink("/claims/" + savedClaim.getId());
            notificationClient.createNotification(notification);
            notification.setNotifyTo(claim.getAgentId().toString());
            notificationClient.createNotification(notification);
        } catch (Exception e) {
            // Log error but don't fail the policy creation
            System.err.println("Failed to send notification: " + e.getMessage());
        }

        return "Claim created successfully.";
    }

    @Override
    public ClaimDTO updateClaim(Long id, ClaimDTO claimDTO) {
        Claim existing = claimsRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Claim not found with id: " + id));
        Claim updated = convertToEntity(claimDTO);
        updated.setId(existing.getId());
        return convertToDTO(claimsRepository.save(updated));
    }

    @Override
    public String changeClaimStatus(Long claimId, ClaimStatus newStatus, Long userId) {
        Claim claim = claimsRepository.findById(claimId)
                .orElseThrow(() -> new RuntimeException("Claim not found with id: " + claimId));
        if (newStatus != ClaimStatus.APPROVED && newStatus != ClaimStatus.REJECTED) {
            return "Status must be APPROVED or REJECTED.";
        }
        claim.setStatus(newStatus);
        claim.setDateStatusChanged(LocalDateTime.now());
        claimsRepository.save(claim);
        return "Claim #" + claimId + " " + newStatus + " successfully.";
    }

    @Override
    public ClaimDisplayDTO patchClaim(Long id, Map<String, Object> updates) {
        Claim claim = claimsRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Claim not found with id: " + id));

        updates.forEach((key, value) -> {
            switch (key) {
                case "customerId":
                    claim.setCustomerId(Long.parseLong(value.toString()));
                    break;
                case "policyId":
                    claim.setPolicyId(Long.parseLong(value.toString()));
                    break;
                case "agentId":
                    claim.setAgentId(Long.parseLong(value.toString()));
                    break;
                case "claim_amount":
                    claim.setClaimAmount(Long.parseLong(value.toString()));
                    break;
                case "claim_reason":
                    claim.setClaimReason((String) value);
                    break;
                case "supporting_docs":
                    claim.setSupportingDocs((String) value);
                    break;
                case "status":
                    claim.setStatus(ClaimStatus.valueOf(value.toString()));
                    break;
                default:
                    throw new IllegalArgumentException("Invalid field: " + key);
            }
        });
        claim.setDateStatusChanged(LocalDateTime.now());
        Claim updatedClaim = claimsRepository.save(claim);
        return convertToDisplayDTO(updatedClaim);
    }

    @Override
    public boolean deleteClaim(Long id) {
        claimsRepository.deleteById(id);
        return true;
    }

    @Override
    public List<ClaimDisplayDTO> getClaimByIdCoA(Long id, String coa, Long acID) {
        Claim claim = null;
        switch (coa) {
            case "admin" -> claim = claimsRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Claim not found with id: " + id));
            case "agent" -> claim = claimsRepository.findByIdAndAgentId(id, acID)
                    .orElseThrow(() -> new RuntimeException("Claim not found with id: " + id));
            case "customer" -> claim = claimsRepository.findByIdAndCustomerId(id, acID)
                    .orElseThrow(() -> new RuntimeException("Claim not found with id: " + id));
        }
        assert claim != null;
        return List.of(convertToDisplayDTO(claim));
    }

    @Override
    public Page<ClaimDisplayDTO> getClaimsByIdsAndStatus(String query, Long pid, String role, String status, Pageable pageable) {
        Page<Claim> claimPage;
        if (role.equals("customer")) {
            if (status.isEmpty()) {
                claimPage = claimsRepository.findAllByCustomerId(query, pid, pageable);
            } else {
                ClaimStatus s = ClaimStatus.valueOf(status);
                claimPage = claimsRepository.findAllByStatusAndCustomerId(query, s, pid, pageable);
            }
        } else if (role.equals("agent")) {
            if (status.isEmpty()) {
                claimPage = claimsRepository.findAllByAgentId(query, pid, pageable);
            } else {
                ClaimStatus s = ClaimStatus.valueOf(status);
                claimPage = claimsRepository.findAllByStatusAndAgentId(query, s, pid, pageable);
            }
        } else { // admin
            if (status.isEmpty()) {
                claimPage = claimsRepository.findAll(pageable);
            } else {
                ClaimStatus s = ClaimStatus.valueOf(status);
                claimPage = claimsRepository.findAllByStatus(s, pageable);
            }
        }
        return claimPage.map(this::convertToDisplayDTO);
    }

    @Override
    public Map<String, Object> getGlobalSummary() {
        Long totalClaims = claimsRepository.count();
        Long approvedClaims = claimsRepository.countByStatus(ClaimStatus.APPROVED);
        Long pendingClaims = claimsRepository.countByStatus(ClaimStatus.PENDING);
        Double totalClaimAmount = claimsRepository.sumAllClaimAmounts();
        Double approvedAmount = claimsRepository.sumClaimAmountsByStatus(ClaimStatus.APPROVED);
        
        Map<String, Object> summary = new HashMap<>();
        summary.put("totalClaims", totalClaims);
        summary.put("approvedClaims", approvedClaims);
        summary.put("pendingClaims", pendingClaims);
        summary.put("totalClaimAmount", totalClaimAmount != null ? totalClaimAmount : 0.0);
        summary.put("approvedAmount", approvedAmount != null ? approvedAmount : 0.0);
        return summary;
    }

    @Override
    public Map<String, Object> getAgentSummary(Long agentId) {
        Long totalClaims = claimsRepository.countByAgentId(agentId);
        Long approvedClaims = claimsRepository.countByStatusAndAgentId(ClaimStatus.APPROVED, agentId);
        Long pendingClaims = claimsRepository.countByStatusAndAgentId(ClaimStatus.PENDING, agentId);
        Double totalClaimAmount = claimsRepository.sumAllClaimAmountsByAgentId(agentId);
        Double approvedAmount = claimsRepository.sumClaimAmountsByStatusByAgentId(ClaimStatus.APPROVED, agentId);
        
        Map<String, Object> summary = new HashMap<>();
        summary.put("totalClaims", totalClaims);
        summary.put("approvedClaims", approvedClaims);
        summary.put("pendingClaims", pendingClaims);
        summary.put("totalClaimAmount", totalClaimAmount != null ? totalClaimAmount : 0.0);
        summary.put("approvedAmount", approvedAmount != null ? approvedAmount : 0.0);
        return summary;
    }

    @Override
    public Map<String, Object> getCustomerSummary(Long customerId) {
        Long totalClaims = claimsRepository.countByCustomerId(customerId);
        Long approvedClaims = claimsRepository.countByStatusAndCustomerId(ClaimStatus.APPROVED, customerId);
        Long pendingClaims = claimsRepository.countByStatusAndCustomerId(ClaimStatus.PENDING, customerId);
        Double totalClaimAmount = claimsRepository.sumAllClaimAmountsByCustomerId(customerId);
        
        Map<String, Object> summary = new HashMap<>();
        summary.put("totalClaims", totalClaims);
        summary.put("approvedClaims", approvedClaims);
        summary.put("pendingClaims", pendingClaims);
        summary.put("totalClaimAmount", totalClaimAmount != null ? totalClaimAmount : 0.0);
        return summary;
    }
}
