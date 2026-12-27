package com.enviora.shared.security;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;
import org.springframework.boot.env.YamlPropertySourceLoader;
import org.springframework.core.io.ClassPathResource;
import org.springframework.test.util.ReflectionTestUtils;

import java.nio.charset.StandardCharsets;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class JwtServiceTest {

    private static final String SECRET = "test-only-jwt-signing-key-not-used-outside-automated-tests";

    private JwtService jwtService(String secret, long expirationMs) {
        JwtService service = new JwtService();
        ReflectionTestUtils.setField(service, "jwtSecret", secret);
        ReflectionTestUtils.setField(service, "accessTokenExpirationMs", expirationMs);
        return service;
    }

    @Test
    @DisplayName("Valid token is accepted and returns its user id")
    void validToken() {
        JwtService service = jwtService(SECRET, 60_000);
        String userId = UUID.randomUUID().toString();

        String token = service.generateToken(userId);

        assertThat(service.validateToken(token)).isTrue();
        assertThat(service.getUserIdFromToken(token)).isEqualTo(userId);
    }

    @Test
    @DisplayName("Expired, foreign-key, unsigned and malformed tokens are rejected")
    void invalidTokens() {
        JwtService service = jwtService(SECRET, 60_000);
        String userId = UUID.randomUUID().toString();
        String expired = jwtService(SECRET, -1_000).generateToken(userId);
        String foreign = Jwts.builder().subject(userId)
                .signWith(Keys.hmacShaKeyFor("another-signing-key-that-is-long-enough".getBytes(StandardCharsets.UTF_8)))
                .compact();
        String unsigned = Jwts.builder().subject(userId).compact();

        assertThat(service.validateToken(expired)).isFalse();
        assertThat(service.validateToken(foreign)).isFalse();
        assertThat(service.validateToken(unsigned)).isFalse();
        assertThat(service.validateToken("not-a-jwt")).isFalse();
    }

    @Test
    @DisplayName("Missing, blank and short secrets are rejected without revealing the value")
    void invalidSecrets() {
        assertThatThrownBy(() -> jwtService(null, 1).validateSecret())
                .isInstanceOf(IllegalStateException.class).hasMessageContaining("not configured");
        assertThatThrownBy(() -> jwtService("   ", 1).validateSecret())
                .isInstanceOf(IllegalStateException.class).hasMessageContaining("not configured");
        assertThatThrownBy(() -> jwtService("x".repeat(31), 1).validateSecret())
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("too short")
                .hasMessageNotContaining("xxx");
        assertThatCode(() -> jwtService("x".repeat(32), 1).validateSecret()).doesNotThrowAnyException();
    }

    @Test
    @DisplayName("Spring context fails to start when the secret is blank")
    void contextFailsWithBlankSecret() {
        ApplicationContextRunner runner = new ApplicationContextRunner()
                .withBean(JwtService.class)
                .withPropertyValues("app.jwt.access-token-expiration-ms=60000");

        runner.withPropertyValues("app.jwt.secret=")
                .run(context -> assertThat(context).hasFailed());
        runner.withPropertyValues("app.jwt.secret=" + SECRET)
                .run(context -> assertThat(context).hasNotFailed());
    }

    @Test
    @DisplayName("application.yml does not contain a fallback secret")
    void noDefaultSecretInConfiguration() throws Exception {
        Object secret = new YamlPropertySourceLoader()
                .load("application", new ClassPathResource("application.yml")).get(0)
                .getProperty("app.jwt.secret");

        assertThat(String.valueOf(secret)).isEqualTo("${JWT_SECRET}");
    }
}
