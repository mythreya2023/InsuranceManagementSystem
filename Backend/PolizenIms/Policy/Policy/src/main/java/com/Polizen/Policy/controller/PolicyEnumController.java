package com.Polizen.Policy.controller;

import com.Polizen.Policy.enums.PolicyStatus;
import com.Polizen.Policy.enums.PolicyTypes;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Arrays;
import java.util.List;

@RestController
@RequestMapping("/enums")
//@CrossOrigin(origins = "http://localhost:5173")
public class PolicyEnumController {

    @GetMapping("/policy-types")
    public ResponseEntity<List<PolicyTypes>> getPolicyTypes() {
        return ResponseEntity.ok(Arrays.asList(PolicyTypes.values()));
    }

    @GetMapping("/policy-statuses")
    public ResponseEntity<List<PolicyStatus>> getPolicyStatuses() {
        return ResponseEntity.ok(Arrays.asList(PolicyStatus.values()));
    }

    @PostMapping("/policy-types/validate")
    public ResponseEntity<Boolean> validatePolicyType(@RequestBody String type) {
        try {
            PolicyTypes.valueOf(type.toUpperCase());
            return ResponseEntity.ok(true);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.ok(false);
        }
    }

    @PostMapping("/policy-statuses/validate")
    public ResponseEntity<Boolean> validatePolicyStatus(@RequestBody String status) {
        try {
            PolicyStatus.valueOf(status.toUpperCase());
            return ResponseEntity.ok(true);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.ok(false);
        }
    }
}
