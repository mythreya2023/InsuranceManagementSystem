package com.Polizen.ApiGateWay.Config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class StaticResourceConfig implements WebMvcConfigurer {

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        registry.addResourceHandler("/supportingDocs/**")
                .addResourceLocations("file:C:/Users/Chowl/OneDrive/Desktop/Polizen/Backend/uploads/supportingDocs/");
    }
}
