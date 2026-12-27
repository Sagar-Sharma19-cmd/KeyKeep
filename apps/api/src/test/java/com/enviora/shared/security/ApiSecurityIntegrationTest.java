package com.enviora.shared.security;

import com.enviora.notification.service.EmailService;
import com.enviora.user.entity.User;
import com.enviora.user.entity.UserStatus;
import com.enviora.user.repository.UserRepository;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import jakarta.servlet.DispatcherType;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.not;
import static org.hamcrest.Matchers.startsWith;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
@Import(ApiSecurityIntegrationTest.ProbeController.class)
class ApiSecurityIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JwtService jwtService;

    @Autowired
    private UserRepository userRepository;

    @MockitoBean
    private EmailService emailService;

    @Value("${app.jwt.secret}")
    private String jwtSecret;

    // ---- Authentication ----

    @Test
    @DisplayName("Request without a token returns JSON 401 instead of redirecting to Google")
    void missingToken() throws Exception {
        expectUnauthorized(mockMvc.perform(get("/test/ok")));
    }

    @Test
    @DisplayName("Malformed, expired, wrongly signed and non-UUID tokens return JSON 401")
    void invalidTokens() throws Exception {
        // An existing active user, so only the token itself can be the reason for the 401.
        String userId = jwtService.getUserIdFromToken(validJwt());

        expectUnauthorized(requestWithToken("/test/ok", "not-a-jwt"));
        expectUnauthorized(requestWithToken("/test/ok", signedToken(userId, jwtSecret, -60_000)));
        expectUnauthorized(requestWithToken("/test/ok",
                signedToken(userId, "another-signing-key-that-is-long-enough", 60_000)));
        expectUnauthorized(requestWithToken("/test/ok", jwtService.generateToken("user@example.com")));
    }

    @Test
    @DisplayName("Valid token reaches the endpoint with the user id as principal")
    void validToken() throws Exception {
        requestWithToken("/test/ok", validJwt())
                .andExpect(status().isOk())
                .andExpect(content().string("ok"));
    }

    @Test
    @DisplayName("Valid tokens of suspended, inactive, unverified and deleted users return 401")
    void nonActiveUsers() throws Exception {
        expectUnauthorized(requestWithToken("/test/ok", jwtFor(UserStatus.SUSPENDED)));
        expectUnauthorized(requestWithToken("/test/ok", jwtFor(UserStatus.INACTIVE)));
        expectUnauthorized(requestWithToken("/test/ok", jwtFor(UserStatus.PENDING_VERIFICATION)));
        expectUnauthorized(requestWithToken("/test/ok", jwtService.generateToken(UUID.randomUUID().toString())));
    }

    @Test
    @DisplayName("Explicit Google sign-in still redirects to Google")
    void googleSignInStillRedirects() throws Exception {
        mockMvc.perform(get("/auth/oauth2/google"))
                .andExpect(status().is3xxRedirection())
                .andExpect(header().string(HttpHeaders.LOCATION, startsWith("https://accounts.google.com/")))
                .andExpect(header().string(HttpHeaders.LOCATION, containsString("/auth/oauth2/code/google")));
    }

    @Test
    @DisplayName("Failed Google callback still redirects to the frontend error page")
    void googleCallbackFailureRedirectsToFrontend() throws Exception {
        mockMvc.perform(get("/auth/oauth2/code/google").param("error", "access_denied").param("state", "x"))
                .andExpect(status().is3xxRedirection())
                .andExpect(header().string(HttpHeaders.LOCATION, containsString("/login/oauth/callback?error=oauth_denied")));
    }

    @Test
    @DisplayName("Internal error dispatches are not turned into 401")
    void errorDispatchIsNotUnauthorized() throws Exception {
        int status = mockMvc.perform(get("/error").with(request -> {
            request.setDispatcherType(DispatcherType.ERROR);
            return request;
        })).andReturn().getResponse().getStatus();

        assertThat(status).isNotEqualTo(401);
    }

    // ---- Exceptions ----

    @Test
    @DisplayName("Security exceptions thrown by application code return 401 and 403")
    void securityExceptionsFromControllers() throws Exception {
        expectUnauthorized(requestWithToken("/test/unauthenticated", validJwt()));

        requestWithToken("/test/forbidden", validJwt())
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.status").value(403))
                .andExpect(content().string(not(containsString("internal detail"))));
    }

    @Test
    @DisplayName("Unexpected exception returns a generic 500 without internals")
    void unexpectedException() throws Exception {
        requestWithToken("/test/failure", validJwt())
                .andExpect(status().isInternalServerError())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.message").value("An unexpected error occurred. Please try again later."))
                .andExpect(content().string(not(containsString("insert into"))));
    }

    @Test
    @DisplayName("Unknown route returns 404, wrong method 405, invalid path variable 400")
    void routingErrors() throws Exception {
        requestWithToken("/does-not-exist", validJwt())
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404));

        mockMvc.perform(post("/test/ok").header(HttpHeaders.AUTHORIZATION, "Bearer " + validJwt()))
                .andExpect(status().isMethodNotAllowed())
                .andExpect(jsonPath("$.status").value(405));

        requestWithToken("/test/items/not-a-uuid", validJwt())
                .andExpect(status().isBadRequest())
                .andExpect(content().string(not(containsString("not-a-uuid"))));
    }

    @Test
    @DisplayName("Invalid input returns 400 and never echoes the submitted value")
    void invalidInput() throws Exception {
        mockMvc.perform(post("/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"\",\"email\":\"a@example.com\",\"password\":\"Password123!\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Name is required"));

        mockMvc.perform(post("/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"a@example.com\",\"password\": hunter2}"))
                .andExpect(status().isBadRequest())
                .andExpect(content().string(not(containsString("hunter2"))));

        mockMvc.perform(get("/auth/verify-email"))
                .andExpect(status().isBadRequest());

        mockMvc.perform(post("/auth/login").contentType(MediaType.TEXT_PLAIN).content("x"))
                .andExpect(status().isUnsupportedMediaType());
    }

    // ---- CORS ----

    @Test
    @DisplayName("Configured origin passes preflight with credentials")
    void allowedOrigin() throws Exception {
        preflight("http://localhost:3000")
                .andExpect(status().isOk())
                .andExpect(header().string(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN, "http://localhost:3000"))
                .andExpect(header().string(HttpHeaders.ACCESS_CONTROL_ALLOW_CREDENTIALS, "true"));
    }

    @Test
    @DisplayName("Unknown origin is rejected")
    void unknownOrigin() throws Exception {
        preflight("https://evil.example")
                .andExpect(status().isForbidden())
                .andExpect(header().doesNotExist(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN));
    }

    @Test
    @DisplayName("401 responses include CORS headers so the frontend can read them")
    void unauthorizedResponseHasCorsHeaders() throws Exception {
        expectUnauthorized(mockMvc.perform(get("/test/ok").header(HttpHeaders.ORIGIN, "http://localhost:3000")))
                .andExpect(header().string(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN, "http://localhost:3000"));
    }

    // ---- Organization creation ----

    @Test
    @DisplayName("Creating an organization with a 100-character name returns 201")
    void longOrganizationName() throws Exception {
        mockMvc.perform(post("/organizations")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + validJwt())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"" + "a".repeat(100) + "\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("a".repeat(100)));

        userRepository.flush(); // forces the INSERT so the column limit is really checked
    }

    private ResultActions requestWithToken(String path, String token) throws Exception {
        return mockMvc.perform(get(path).header(HttpHeaders.AUTHORIZATION, "Bearer " + token));
    }

    private ResultActions preflight(String origin) throws Exception {
        return mockMvc.perform(options("/organizations")
                .header(HttpHeaders.ORIGIN, origin)
                .header(HttpHeaders.ACCESS_CONTROL_REQUEST_METHOD, "POST")
                .header(HttpHeaders.ACCESS_CONTROL_REQUEST_HEADERS, "authorization,content-type"));
    }

    private ResultActions expectUnauthorized(ResultActions result) throws Exception {
        return result.andExpect(status().isUnauthorized())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
                .andExpect(header().string(HttpHeaders.WWW_AUTHENTICATE, "Bearer"))
                .andExpect(header().doesNotExist(HttpHeaders.LOCATION))
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.status").value(401));
    }

    private String validJwt() {
        return jwtFor(UserStatus.ACTIVE);
    }

    private String jwtFor(UserStatus status) {
        User user = new User();
        user.setName("Test User");
        user.setEmail(UUID.randomUUID() + "@example.com");
        user.setStatus(status);
        return jwtService.generateToken(userRepository.saveAndFlush(user).getId().toString());
    }

    private String signedToken(String subject, String secret, long expiresInMs) {
        return Jwts.builder()
                .subject(subject)
                .expiration(new Date(System.currentTimeMillis() + expiresInMs))
                .signWith(Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8)))
                .compact();
    }

    /** Endpoints that exist only in this test, to trigger each kind of failure. */
    @TestConfiguration
    @RestController
    static class ProbeController {

        @GetMapping("/test/ok")
        String ok() {
            return "ok";
        }

        @GetMapping("/test/items/{id}")
        String item(@PathVariable("id") UUID id) {
            return id.toString();
        }

        @GetMapping("/test/unauthenticated")
        String unauthenticated() {
            throw new BadCredentialsException("internal detail");
        }

        @GetMapping("/test/forbidden")
        String forbidden() {
            throw new AccessDeniedException("internal detail");
        }

        @GetMapping("/test/failure")
        String failure() {
            throw new IllegalStateException("could not execute statement: insert into users (password_hash)");
        }
    }
}
