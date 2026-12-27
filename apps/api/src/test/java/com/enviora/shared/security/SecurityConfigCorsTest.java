package com.enviora.shared.security;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class SecurityConfigCorsTest {

    private SecurityConfig config(String... origins) {
        return new SecurityConfig(null, null, null, null, List.of(origins));
    }

    @Test
    @DisplayName("Every configured origin is allowed and no others")
    void usesConfiguredOrigins() {
        UrlBasedCorsConfigurationSource source = (UrlBasedCorsConfigurationSource)
                config("http://localhost:3000", "https://app.example.com").corsConfigurationSource();
        CorsConfiguration cors = source.getCorsConfigurations().get("/**");

        assertThat(cors.checkOrigin("http://localhost:3000")).isNotNull();
        assertThat(cors.checkOrigin("https://app.example.com")).isNotNull();
        assertThat(cors.checkOrigin("https://app.example.com.evil.example")).isNull();
    }

    @Test
    @DisplayName("Wildcard origin is rejected because credentials are enabled")
    void rejectsWildcard() {
        assertThatThrownBy(() -> config("*").corsConfigurationSource())
                .isInstanceOf(IllegalArgumentException.class);
    }
}
