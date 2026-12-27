package com.enviora.secret;

import com.enviora.audit.entity.AuditAction;
import com.enviora.audit.entity.AuditLog;
import com.enviora.organization.entity.MembershipRole;
import com.enviora.secret.SecretTestData.Place;
import com.enviora.shared.security.JwtService;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.jayway.jsonpath.JsonPath;
import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.context.annotation.Import;
import org.springframework.dao.DataAccessException;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.not;
import static org.junit.jupiter.api.Assumptions.assumeTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.request;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Runs with verbose logging, so that the logging test covers more than production writes. */
@SpringBootTest(properties = {
        "logging.level.org.springframework.web=TRACE",
        "logging.level.org.hibernate.orm.jdbc.bind=TRACE",
        "logging.level.com.enviora=TRACE"
})
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
@Import(SecretTestData.class)
@ExtendWith(OutputCaptureExtension.class)
class SecretControllerIntegrationTest {

    private static final String PLAINTEXT = "sk_live_PLAINTEXT_canary_1";
    private static final String SECOND = "sk_live_PLAINTEXT_canary_2";

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private JwtService jwtService;

    @Autowired
    private SecretTestData data;

    @Autowired
    private EntityManager entityManager;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    private Place acme;
    private UUID owner;

    @BeforeEach
    void setUp() {
        acme = data.place("Acme");
        owner = acme.ownerId();
    }

    // ---- Creation ----

    @Test
    @DisplayName("Creating a secret returns metadata at version 1 and never the value")
    void creates() throws Exception {
        String response = create(owner, acme.path(), " API_KEY ", " Payments ", PLAINTEXT)
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("API_KEY"))
                .andExpect(jsonPath("$.description").value("Payments"))
                .andExpect(jsonPath("$.status").value("ACTIVE"))
                .andExpect(jsonPath("$.currentVersion").value(1))
                .andExpect(jsonPath("$.environmentId").value(acme.environmentId().toString()))
                .andReturn().getResponse().getContentAsString();

        assertMetadataOnly(response);
    }

    @Test
    @DisplayName("Values are stored exactly, including spaces, line breaks and 64 KB of text")
    void keepsValuesExactly() throws Exception {
        List<String> values = List.of("  padded\n", "-----BEGIN KEY-----\r\nabc\r\n", "पासवर्ड 🔑", "x".repeat(64 * 1024));
        for (int i = 0; i < values.size(); i++) {
            assertThat(revealed(createdPath("KEY_" + i, values.get(i)))).isEqualTo(values.get(i));
        }
    }

    @Test
    @DisplayName("Invalid input returns 400 with a clear message that does not repeat the value")
    void validation() throws Exception {
        expectInvalid(create(owner, acme.path(), null, null, PLAINTEXT), "Secret name is required");
        for (String name : List.of("", "1KEY", "MY KEY", "KEY=1", "KEY/1", "ключ", "-KEY")) {
            expectInvalid(create(owner, acme.path(), name, null, PLAINTEXT), "must start with a letter or underscore");
        }
        expectInvalid(create(owner, acme.path(), "A".repeat(101), null, PLAINTEXT), "at most 100 characters");
        expectInvalid(create(owner, acme.path(), "KEY", "a".repeat(501), PLAINTEXT), "at most 500 characters");
        expectInvalid(create(owner, acme.path(), "KEY", null, null), "Secret value is required");
        expectInvalid(create(owner, acme.path(), "KEY", null, ""), "Secret value is required");
        expectInvalid(create(owner, acme.path(), "KEY", null, "é".repeat(32 * 1024 + 1)), "at most 64 KB");
        // Half of a character. Written as an escape, because it cannot be encoded.
        expectInvalid(mockMvc.perform(authorized(owner, HttpMethod.POST, acme.path())
                .content("{\"name\":\"KEY\",\"value\":\"\\ud800\"}")), "invalid text");

        assertThat(entityManager.createQuery("SELECT COUNT(s) FROM Secret s", Long.class).getSingleResult()).isZero();
    }

    @Test
    @DisplayName("Names are unique within an environment, ignoring case, also after archiving")
    void duplicateNames() throws Exception {
        String path = createdPath("API_KEY", PLAINTEXT);

        create(owner, acme.path(), "api_key", null, SECOND)
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message", containsString("already exists")));
        create(owner, acme.path(acme.environment(1).id()), "API_KEY", null, SECOND).andExpect(status().isCreated());

        call(owner, HttpMethod.POST, path + "/archive", null).andExpect(status().isOk());
        create(owner, acme.path(), "API_KEY", null, SECOND)
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message", containsString("archived secret")));
    }

    // ---- List and metadata ----

    @Test
    @DisplayName("The list holds one environment's active secrets, sorted by name, without values")
    void lists() throws Exception {
        createdPath("zeta", PLAINTEXT);
        createdPath("ALPHA", PLAINTEXT);
        create(owner, acme.path(acme.environment(2).id()), "PRODUCTION_ONLY", null, PLAINTEXT);
        call(owner, HttpMethod.POST, createdPath("OLD", PLAINTEXT) + "/archive", null).andExpect(status().isOk());

        assertMetadataOnly(call(owner, HttpMethod.GET, acme.path(), null)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].name", contains("ALPHA", "zeta")))
                .andReturn().getResponse().getContentAsString());
        call(owner, HttpMethod.GET, acme.path() + "?status=ARCHIVED", null)
                .andExpect(jsonPath("$[*].name", contains("OLD")));
    }

    @Test
    @DisplayName("Search finds part of a name, ignores case and treats wildcards as text")
    void searches() throws Exception {
        createdPath("STRIPE_API_KEY", PLAINTEXT);
        createdPath("DATABASE_URL", PLAINTEXT);

        call(owner, HttpMethod.GET, acme.path() + "?search=stripe", null)
                .andExpect(jsonPath("$[*].name", contains("STRIPE_API_KEY")));
        call(owner, HttpMethod.GET, acme.path() + "?search=E_U", null)
                .andExpect(jsonPath("$[*].name", contains("DATABASE_URL")));
        call(owner, HttpMethod.GET, acme.path() + "?search={s}", null, "%").andExpect(jsonPath("$", hasSize(0)));
        call(owner, HttpMethod.GET, acme.path() + "?search=", null).andExpect(jsonPath("$", hasSize(2)));
    }

    // ---- Reveal ----

    @Test
    @DisplayName("Reveal returns the current value and forbids caching")
    void reveals() throws Exception {
        call(owner, HttpMethod.POST, createdPath("API_KEY", PLAINTEXT) + "/reveal", null)
                .andExpect(status().isOk())
                .andExpect(header().string(HttpHeaders.CACHE_CONTROL, containsString("no-store")))
                .andExpect(jsonPath("$.versionNumber").value(1))
                .andExpect(jsonPath("$.value").value(PLAINTEXT));
    }

    @Test
    @DisplayName("Reveal is not available as a GET request")
    void revealNeedsPost() throws Exception {
        call(owner, HttpMethod.GET, createdPath("API_KEY", PLAINTEXT) + "/reveal", null)
                .andExpect(status().isMethodNotAllowed());
    }

    @Test
    @DisplayName("Ciphertext moved to another secret is refused with a generic error")
    void movedCiphertext(CapturedOutput output) throws Exception {
        String victim = createdPath("VICTIM", PLAINTEXT);
        String target = createdPath("TARGET", SECOND);
        entityManager.flush();
        entityManager.clear();
        // A copied row, because versions cannot be updated.
        jdbcTemplate.update("""
                INSERT INTO secret_versions
                    (id, secret_id, version_number, ciphertext, nonce, encrypted_dek, key_id, algorithm, created_by, created_at)
                SELECT ?, ?, 2, ciphertext, nonce, encrypted_dek, key_id, algorithm, created_by, created_at
                FROM secret_versions WHERE secret_id = ?
                """, UUID.randomUUID(), idIn(target), idIn(victim));
        jdbcTemplate.update("UPDATE secrets SET current_version = 2 WHERE id = ?", idIn(target));

        call(owner, HttpMethod.POST, target + "/reveal", null)
                .andExpect(status().isInternalServerError())
                .andExpect(jsonPath("$.value").doesNotExist())
                .andExpect(jsonPath("$.message", containsString("unexpected error")));
        assertThat(output).contains("Decryption failed").doesNotContain(PLAINTEXT);
        assertThat(auditedActions()).doesNotContain(AuditAction.SECRET_REVEALED);
    }

    // ---- Versions ----

    @Test
    @DisplayName("An update adds a version and leaves the earlier one untouched")
    void addsVersions() throws Exception {
        String path = createdPath("API_KEY", PLAINTEXT);
        entityManager.flush();
        byte[] before = ciphertext(path, 1);

        assertMetadataOnly(addVersion(owner, path, SECOND, 1)
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.currentVersion").value(2))
                .andReturn().getResponse().getContentAsString());

        entityManager.flush();
        assertThat(revealed(path)).isEqualTo(SECOND);
        assertThat(ciphertext(path, 1)).isEqualTo(before);
    }

    @Test
    @DisplayName("Restoring version 1 of 3 creates version 4 with its value and a new encryption")
    void restoresVersion() throws Exception {
        String path = createdPath("API_KEY", PLAINTEXT);
        addVersion(owner, path, SECOND, 1).andExpect(status().isCreated());
        addVersion(owner, path, "third", 2).andExpect(status().isCreated());

        restoreVersion(owner, path, 1, 3)
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.currentVersion").value(4));

        entityManager.flush();
        assertThat(revealed(path)).isEqualTo(PLAINTEXT);
        assertThat(ciphertext(path, 4)).isNotEqualTo(ciphertext(path, 1));
        assertMetadataOnly(call(owner, HttpMethod.GET, path + "/versions", null)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].versionNumber", contains(4, 3, 2, 1)))
                .andExpect(jsonPath("$[*].restoredFromVersion", contains(1, null, null, null)))
                .andExpect(jsonPath("$[0].createdBy").value("Acme owner"))
                .andReturn().getResponse().getContentAsString());
    }

    @Test
    @DisplayName("An outdated or missing expected version, and an unknown or current version, are refused")
    void versionConflicts() throws Exception {
        String path = createdPath("API_KEY", PLAINTEXT);
        addVersion(owner, path, SECOND, 1).andExpect(status().isCreated());

        addVersion(owner, path, "late", 1)
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message", containsString("changed in the meantime")));
        restoreVersion(owner, path, 1, 1).andExpect(status().isConflict());
        restoreVersion(owner, path, 2, 2).andExpect(status().isConflict());
        restoreVersion(owner, path, 9, 2).andExpect(status().isNotFound());
        expectInvalid(addVersion(owner, path, "x", null), "Expected version is required");
        expectInvalid(addVersion(owner, path, "", 2), "Secret value is required");

        assertThat(revealed(path)).isEqualTo(SECOND);
    }

    // ---- Archive ----

    @Test
    @DisplayName("Archived secrets keep their history but cannot be used until they are restored")
    void archives() throws Exception {
        String path = createdPath("API_KEY", PLAINTEXT);

        for (int attempt = 0; attempt < 2; attempt++) {
            call(owner, HttpMethod.POST, path + "/archive", null)
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.status").value("ARCHIVED"))
                    .andExpect(jsonPath("$.archivedAt").isNotEmpty());
        }
        call(owner, HttpMethod.GET, path + "/versions", null).andExpect(jsonPath("$", hasSize(1)));
        call(owner, HttpMethod.POST, path + "/reveal", null).andExpect(status().isConflict());
        addVersion(owner, path, SECOND, 1).andExpect(status().isConflict());

        call(owner, HttpMethod.POST, path + "/restore", null)
                .andExpect(jsonPath("$.status").value("ACTIVE"))
                .andExpect(jsonPath("$.archivedAt").isEmpty());
        assertThat(revealed(path)).isEqualTo(PLAINTEXT);
        assertThat(auditedActions()).containsExactly(AuditAction.SECRET_CREATED, AuditAction.SECRET_ARCHIVED,
                AuditAction.SECRET_RESTORED, AuditAction.SECRET_REVEALED);
    }

    @Test
    @DisplayName("Secrets of an archived project show metadata only")
    void archivedProject() throws Exception {
        String path = createdPath("API_KEY", PLAINTEXT);
        call(owner, HttpMethod.POST, "/projects/" + acme.projectId() + "/archive", null).andExpect(status().isOk());

        call(owner, HttpMethod.GET, path, null).andExpect(status().isOk());
        call(owner, HttpMethod.POST, path + "/reveal", null).andExpect(status().isConflict());
        addVersion(owner, path, SECOND, 1).andExpect(status().isConflict());
        create(owner, acme.path(), "NEW", null, SECOND).andExpect(status().isConflict());
        call(owner, HttpMethod.POST, path + "/archive", null).andExpect(status().isConflict());
    }

    @Test
    @DisplayName("Secrets cannot be deleted or overwritten")
    void noDelete() throws Exception {
        String path = createdPath("API_KEY", PLAINTEXT);
        call(owner, HttpMethod.DELETE, path, null).andExpect(status().isMethodNotAllowed());
        call(owner, HttpMethod.PUT, path, Map.of()).andExpect(status().isMethodNotAllowed());
    }

    // ---- Authorization ----

    @ParameterizedTest
    @EnumSource(MembershipRole.class)
    @DisplayName("Everyone reads metadata, viewers cannot reveal, and only owners and admins make changes")
    void roles(MembershipRole role) throws Exception {
        String path = createdPath("API_KEY", PLAINTEXT);
        UUID user = data.member(acme, role);
        boolean canManage = role == MembershipRole.OWNER || role == MembershipRole.ADMIN;

        for (String readable : List.of(acme.path(), path, path + "/versions")) {
            call(user, HttpMethod.GET, readable, null).andExpect(status().isOk());
        }
        call(user, HttpMethod.POST, path + "/reveal", null)
                .andExpect(status().is(role == MembershipRole.VIEWER ? 403 : 200));
        create(user, acme.path(), "NEW", null, SECOND).andExpect(status().is(canManage ? 201 : 403));
        addVersion(user, path, SECOND, 1).andExpect(status().is(canManage ? 201 : 403));
        restoreVersion(user, path, 1, 2).andExpect(status().is(canManage ? 201 : 403));
        call(user, HttpMethod.POST, path + "/archive", null).andExpect(status().is(canManage ? 200 : 403));
        call(user, HttpMethod.POST, path + "/restore", null).andExpect(status().is(canManage ? 200 : 403));
    }

    @Test
    @DisplayName("Another organization's secret is indistinguishable from a missing one on every endpoint")
    void organizationIsolation() throws Exception {
        UUID outsider = data.place("Globex").ownerId();
        String secretId = idIn(createdPath("API_KEY", PLAINTEXT)).toString();

        for (Endpoint endpoint : endpoints(secretId)) {
            String foreign = notFoundBody(outsider, endpoint, acme.projectId());
            String missing = notFoundBody(outsider, endpoint, UUID.randomUUID());
            assertThat(foreign).isEqualTo(missing).doesNotContain("Acme", "API_KEY");
        }
    }

    @Test
    @DisplayName("A secret is only found through its own project and environment")
    void ownershipChain() throws Exception {
        String secretId = idIn(createdPath("API_KEY", PLAINTEXT)).toString();
        Place globex = data.place("Globex");
        UUID both = globex.ownerId();
        UUID staging = acme.environment(1).id();

        for (Endpoint endpoint : endpoints(secretId)) {
            // The caller owns Globex, so only the mismatch between the ids can stop these requests.
            call(both, endpoint.method(), "/projects/" + globex.projectId() + "/environments/"
                    + acme.environmentId() + endpoint.suffix(), endpoint.body()).andExpect(status().isNotFound());
            if (endpoint.suffix().contains(secretId)) {
                call(both, endpoint.method(), globex.path().replace("/secrets", "") + endpoint.suffix(),
                        endpoint.body()).andExpect(status().isNotFound());
                call(owner, endpoint.method(), acme.path(staging).replace("/secrets", "") + endpoint.suffix(),
                        endpoint.body()).andExpect(status().isNotFound());
            }
        }
    }

    @Test
    @DisplayName("Every endpoint requires authentication")
    void requiresAuthentication() throws Exception {
        for (Endpoint endpoint : endpoints(UUID.randomUUID().toString())) {
            mockMvc.perform(request(endpoint.method(), acme.path().replace("/secrets", "") + endpoint.suffix()))
                    .andExpect(status().isUnauthorized());
        }
    }

    // ---- Audit and leaks ----

    @Test
    @DisplayName("Every action leaves one audit entry with its actor and location")
    void audits() throws Exception {
        String path = createdPath("API_KEY", PLAINTEXT);
        revealed(path);
        addVersion(owner, path, SECOND, 1);
        restoreVersion(owner, path, 1, 2);
        call(owner, HttpMethod.POST, path + "/archive", null);
        call(owner, HttpMethod.POST, path + "/restore", null);

        assertThat(auditedActions()).containsExactly(AuditAction.values());
        assertThat(auditLogs()).allSatisfy(entry -> {
            assertThat(entry.getActorId()).isEqualTo(owner);
            assertThat(entry.getOrganizationId()).isEqualTo(acme.organizationId());
            assertThat(entry.getProjectId()).isEqualTo(acme.projectId());
            assertThat(entry.getEnvironmentId()).isEqualTo(acme.environmentId());
            assertThat(entry.getSecretId()).isEqualTo(idIn(path));
            assertThat(entry.getCreatedAt()).isNotNull();
        });
        assertThat(auditLogs()).extracting(AuditLog::getVersionNumber).containsExactly(1, 1, 2, 3, 3, 3);
    }

    @Test
    @DisplayName("Refused requests leave no audit entry of a reveal or change")
    void refusedRequestsAreNotRecordedAsDone() throws Exception {
        String path = createdPath("API_KEY", PLAINTEXT);
        call(data.member(acme, MembershipRole.VIEWER), HttpMethod.POST, path + "/reveal", null);
        addVersion(owner, path, SECOND, 7);

        assertThat(auditedActions()).containsExactly(AuditAction.SECRET_CREATED);
    }

    @Test
    @DisplayName("No column of any secret or audit table contains a value")
    void noPlaintextInDatabase() throws Exception {
        String path = createdPath("API_KEY", PLAINTEXT);
        addVersion(owner, path, SECOND, 1);
        restoreVersion(owner, path, 1, 2);
        revealed(path);
        entityManager.flush();

        for (String table : List.of("secrets", "secret_versions", "audit_logs")) {
            List<Map<String, Object>> rows = jdbcTemplate.queryForList("SELECT * FROM " + table);
            assertThat(rows).isNotEmpty();
            for (Map<String, Object> row : rows) {
                row.forEach((column, value) -> assertThat(asText(value))
                        .as(table + "." + column).doesNotContain(PLAINTEXT, SECOND));
            }
        }
    }

    @Test
    @DisplayName("No value is logged, even with verbose logging and failing requests")
    void noPlaintextInLogs(CapturedOutput output) throws Exception {
        String path = createdPath("API_KEY", PLAINTEXT);
        revealed(path);
        addVersion(owner, path, SECOND, 1).andExpect(status().isCreated());
        restoreVersion(owner, path, 1, 2).andExpect(status().isCreated());
        create(owner, acme.path(), "API_KEY", null, PLAINTEXT).andExpect(status().isConflict());
        create(owner, acme.path(), "not valid", null, PLAINTEXT).andExpect(status().isBadRequest());
        create(owner, acme.path(), "BIG", null, PLAINTEXT.repeat(4000)).andExpect(status().isBadRequest());
        mockMvc.perform(authorized(owner, HttpMethod.POST, acme.path())
                .content("{\"name\":\"BROKEN\",\"value\":\"" + PLAINTEXT + "\" oops")).andExpect(status().isBadRequest());
        mockMvc.perform(authorized(owner, HttpMethod.POST, acme.path())
                .content("{\"name\":\"WRONG_TYPE\",\"value\":{\"a\":\"" + PLAINTEXT + "\"}}"))
                .andExpect(status().isBadRequest());

        // Proves that request bodies were logged at all.
        assertThat(output).contains("CreateSecretRequest[name=API_KEY").contains("value=[REDACTED]");
        assertThat(output.getAll()).doesNotContain("PLAINTEXT_canary");
    }

    @ParameterizedTest
    @ValueSource(strings = {
            "UPDATE secret_versions SET algorithm = 'x'", "DELETE FROM secret_versions",
            "UPDATE audit_logs SET version_number = 9", "DELETE FROM audit_logs"
    })
    @DisplayName("PostgreSQL refuses to change or delete versions and audit entries")
    void immutableRows(String sql) throws Exception {
        assumeTrue(data.hasMigrations(), "needs PostgreSQL with the migrations");
        createdPath("API_KEY", PLAINTEXT);
        entityManager.flush();

        assertThatThrownBy(() -> jdbcTemplate.update(sql))
                .isInstanceOf(DataAccessException.class)
                .hasMessageContaining("cannot be changed or deleted");
    }

    // ---- Helpers ----

    private record Endpoint(HttpMethod method, String suffix, Object body) {
    }

    private static List<Endpoint> endpoints(String secretId) {
        String secret = "/secrets/" + secretId;
        return List.of(
                new Endpoint(HttpMethod.GET, "/secrets", null),
                new Endpoint(HttpMethod.POST, "/secrets", secretBody("NEW", null, SECOND)),
                new Endpoint(HttpMethod.GET, secret, null),
                new Endpoint(HttpMethod.POST, secret + "/reveal", null),
                new Endpoint(HttpMethod.GET, secret + "/versions", null),
                new Endpoint(HttpMethod.POST, secret + "/versions", Map.of("value", SECOND, "expectedVersion", 1)),
                new Endpoint(HttpMethod.POST, secret + "/versions/1/restore", Map.of("expectedVersion", 1)),
                new Endpoint(HttpMethod.POST, secret + "/archive", null),
                new Endpoint(HttpMethod.POST, secret + "/restore", null)
        );
    }

    private String notFoundBody(UUID user, Endpoint endpoint, UUID projectId) throws Exception {
        String path = "/projects/" + projectId + "/environments/" + acme.environmentId() + endpoint.suffix();
        return call(user, endpoint.method(), path, endpoint.body())
                .andExpect(status().isNotFound())
                .andReturn().getResponse().getContentAsString()
                .replaceAll("\"timestamp\":\"[^\"]*\"", "");
    }

    private static Map<String, Object> secretBody(String name, String description, String value) {
        Map<String, Object> body = new HashMap<>();
        body.put("name", name);
        body.put("description", description);
        body.put("value", value);
        return body;
    }

    private ResultActions create(UUID user, String path, String name, String description, String value)
            throws Exception {
        return call(user, HttpMethod.POST, path, secretBody(name, description, value));
    }

    /** Creates a secret in Acme's development environment and returns its path. */
    private String createdPath(String name, String value) throws Exception {
        String response = create(owner, acme.path(), name, null, value)
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        return acme.path() + "/" + JsonPath.read(response, "$.id");
    }

    private ResultActions addVersion(UUID user, String path, String value, Integer expectedVersion) throws Exception {
        Map<String, Object> body = new HashMap<>();
        body.put("value", value);
        body.put("expectedVersion", expectedVersion);
        return call(user, HttpMethod.POST, path + "/versions", body);
    }

    private ResultActions restoreVersion(UUID user, String path, int version, int expectedVersion) throws Exception {
        return call(user, HttpMethod.POST, path + "/versions/" + version + "/restore",
                Map.of("expectedVersion", expectedVersion));
    }

    private String revealed(String path) throws Exception {
        return JsonPath.read(call(owner, HttpMethod.POST, path + "/reveal", null)
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8), "$.value");
    }

    private ResultActions call(UUID user, HttpMethod method, String path, Object body, Object... variables)
            throws Exception {
        MockHttpServletRequestBuilder builder = authorized(user, method, path, variables);
        if (body != null) {
            builder.content(objectMapper.writeValueAsString(body));
        }
        return mockMvc.perform(builder);
    }

    private MockHttpServletRequestBuilder authorized(UUID user, HttpMethod method, String path, Object... variables) {
        return request(method, path, variables)
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + jwtService.generateToken(user.toString()))
                .contentType(MediaType.APPLICATION_JSON);
    }

    private static void expectInvalid(ResultActions result, String message) throws Exception {
        result.andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message", containsString(message)))
                .andExpect(jsonPath("$.message", not(containsString("canary"))));
    }

    private static void assertMetadataOnly(String response) {
        assertThat(response).doesNotContain(PLAINTEXT, SECOND)
                .doesNotContainIgnoringCase("\"value\"", "ciphertext", "nonce", "dek", "keyId", "algorithm");
    }

    private static UUID idIn(String path) {
        return UUID.fromString(path.substring(path.lastIndexOf('/') + 1));
    }

    private byte[] ciphertext(String path, int version) {
        return jdbcTemplate.queryForObject(
                "SELECT ciphertext FROM secret_versions WHERE secret_id = ? AND version_number = ?",
                byte[].class, idIn(path), version);
    }

    private List<AuditLog> auditLogs() {
        return entityManager.createQuery(
                "SELECT a FROM AuditLog a WHERE a.organizationId = :id ORDER BY a.createdAt", AuditLog.class)
                .setParameter("id", acme.organizationId()).getResultList();
    }

    private List<AuditAction> auditedActions() {
        return auditLogs().stream().map(AuditLog::getAction).toList();
    }

    private static String asText(Object value) {
        return value instanceof byte[] bytes ? new String(bytes, StandardCharsets.ISO_8859_1) : String.valueOf(value);
    }
}
