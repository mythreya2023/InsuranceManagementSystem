package com.Polizen.Dashboard.config;

import feign.RequestInterceptor;
import jakarta.servlet.http.HttpServletRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

/**
 * Propagates the inbound Authorization header (JWT) to outbound Feign requests.
 */
@Configuration
public class FeignAuthConfig {

    private static final Logger log = LoggerFactory.getLogger(FeignAuthConfig.class);

    @Bean
    public RequestInterceptor authForwardingInterceptor() {
        return template -> {
            log.info("FeignAuthConfig: Intercepting request to {}", template.url());
            
            ServletRequestAttributes attrs = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
            if (attrs == null) {
                log.warn("FeignAuthConfig: No request context found - token will NOT be forwarded!");
                return; // no request scope (async or scheduled execution)
            }
            
            HttpServletRequest request = attrs.getRequest();
            String auth = request.getHeader("Authorization");
            
            if (auth != null && !auth.isBlank()) {
                log.info("FeignAuthConfig: Found Authorization header, forwarding token");
                template.header("Authorization", auth);
            } else {
                log.warn("FeignAuthConfig: No Authorization header found in request - token will NOT be forwarded!");
            }
        };
    }
}

