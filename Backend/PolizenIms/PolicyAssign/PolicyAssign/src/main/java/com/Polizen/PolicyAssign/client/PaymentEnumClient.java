package com.Polizen.PolicyAssign.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

import java.util.List;

@FeignClient(name = "POLICYASSIGN")
public interface PaymentEnumClient {

    @GetMapping("/enums/payment-period-types")
    List<String> getPaymentPeriodTypes();

    @PostMapping("/enums/payment-period-types/validate")
    Boolean validatePaymentPeriodType(@RequestBody String type);
}
