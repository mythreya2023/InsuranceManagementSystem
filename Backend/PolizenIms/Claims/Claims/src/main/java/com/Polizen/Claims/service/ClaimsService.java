package com.Polizen.Claims.service;

import com.Polizen.Claims.dto.ClaimDTO;
import com.Polizen.Claims.dto.ClaimDisplayDTO;
import com.Polizen.Claims.enums.ClaimStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.Map;

public interface ClaimsService {
    String createClaim(ClaimDTO claimDTO, List<MultipartFile> files) throws IOException;
    ClaimDTO updateClaim(Long id, ClaimDTO claimDTO);
    boolean deleteClaim(Long id);

    String changeClaimStatus(Long claimId, ClaimStatus newStatus, Long userId);

    ClaimDisplayDTO patchClaim(Long id, Map<String, Object> updates);

    List<ClaimDisplayDTO> getClaimByIdCoA(Long id, String coa, Long acID);

    Page<ClaimDisplayDTO> getClaimsByIdsAndStatus(String query, Long pid, String role, String status, Pageable pageable);
    
    Map<String, Object> getGlobalSummary();
    Map<String, Object> getAgentSummary(Long agentId);
    Map<String, Object> getCustomerSummary(Long customerId);
} 