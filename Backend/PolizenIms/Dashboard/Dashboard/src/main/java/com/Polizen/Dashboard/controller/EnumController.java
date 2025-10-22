package com.Polizen.Dashboard.controller;

import com.Polizen.Dashboard.client.ClaimEnumClient;
import com.Polizen.Dashboard.client.PolicyEnumClient;
import com.Polizen.Dashboard.client.UserEnumClient;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/enums")
public class EnumController {

    private final UserEnumClient userEnumClient;
    private final ClaimEnumClient claimEnumClient;
    private final PolicyEnumClient policyEnumClient;

    public EnumController(UserEnumClient userEnumClient, ClaimEnumClient claimEnumClient, PolicyEnumClient policyEnumClient) {
        this.userEnumClient = userEnumClient;
        this.claimEnumClient = claimEnumClient;
        this.policyEnumClient = policyEnumClient;
    }

    @GetMapping("/user-roles")
    public ResponseEntity<List<String>> getUserRoles() {
        return ResponseEntity.ok(userEnumClient.getUserRoles());
    }

    @GetMapping("/claim-statuses")
    public ResponseEntity<List<String>> getClaimStatuses() {
        return ResponseEntity.ok(claimEnumClient.getClaimStatuses());
    }

    @GetMapping("/policy-types")
    public ResponseEntity<List<String>> getPolicyTypes() {
        return ResponseEntity.ok(policyEnumClient.getPolicyTypes());
    }

    @GetMapping("/policy-statuses")
    public ResponseEntity<List<String>> getPolicyStatuses() {
        return ResponseEntity.ok(policyEnumClient.getPolicyStatuses());
    }
}