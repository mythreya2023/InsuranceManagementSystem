package com.Polizen.PolicyAssign.controller;

import com.Polizen.PolicyAssign.enums.PaymentPeriodType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Arrays;
import java.util.List;

@RestController
@RequestMapping("/enums")
//@CrossOrigin(origins = "http://localhost:5173")
public class PaymentEnumController {

    @GetMapping("/payment-period-types")
    public ResponseEntity<List<PaymentPeriodType>> getPaymentPeriodTypes() {
        return ResponseEntity.ok(Arrays.asList(PaymentPeriodType.values()));
    }

    @PostMapping("/payment-period-types/validate")
    public ResponseEntity<Boolean> validatePaymentPeriodType(@RequestBody String type) {
        try {
            PaymentPeriodType.valueOf(type.toUpperCase());
            return ResponseEntity.ok(true);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.ok(false);
        }
    }
}
