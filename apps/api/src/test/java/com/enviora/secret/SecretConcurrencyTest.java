package com.enviora.secret;

import com.enviora.secret.SecretTestData.Place;
import com.enviora.secret.dto.CreateSecretRequest;
import com.enviora.secret.dto.CreateSecretVersionRequest;
import com.enviora.secret.dto.SecretResponse;
import com.enviora.secret.dto.SecretValue;
import com.enviora.secret.entity.SecretStatus;
import com.enviora.secret.service.SecretService;
import com.enviora.shared.exception.ApiException;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;

import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.Callable;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.function.IntFunction;
import java.util.stream.IntStream;

import static org.assertj.core.api.Assertions.assertThat;
import static org.junit.jupiter.api.Assumptions.assumeTrue;

/** Not transactional, because simultaneous requests need transactions of their own. */
@SpringBootTest
@ActiveProfiles("test")
@Import(SecretTestData.class)
class SecretConcurrencyTest {

    private static final int REQUESTS = 8;

    @Autowired
    private SecretService secretService;

    @Autowired
    private SecretTestData data;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    private Place place;

    @BeforeEach
    void setUp() {
        place = data.place("Acme");
    }

    /** Other tests expect empty tables. The first two only allow TRUNCATE, see V10 and V11. */
    @AfterEach
    void cleanUp() {
        jdbcTemplate.execute("TRUNCATE TABLE audit_logs");
        jdbcTemplate.execute("TRUNCATE TABLE secret_versions");
        for (String table : List.of("secrets", "environments", "projects", "memberships", "organizations", "users")) {
            jdbcTemplate.update("DELETE FROM " + table);
        }
    }

    @Test
    @DisplayName("Of several simultaneous updates one succeeds and the others get a conflict")
    void simultaneousUpdates() throws Exception {
        SecretResponse secret = create("API_KEY", "original");

        List<Object> results = runTogether(i -> () -> secretService.createVersion(
                place.ownerId(), place.projectId(), place.environmentId(), secret.id(),
                new CreateSecretVersionRequest(new SecretValue("value " + i), 1)));

        assertOneSuccess(results);
        int winner = IntStream.range(0, REQUESTS)
                .filter(i -> results.get(i) instanceof SecretResponse).findFirst().orElseThrow();
        assertThat(secretService.listVersions(place.ownerId(), place.projectId(), place.environmentId(), secret.id()))
                .hasSize(2);
        assertThat(secretService.revealSecret(place.ownerId(), place.projectId(), place.environmentId(), secret.id())
                .value().text()).isEqualTo("value " + winner);
    }

    @Test
    @DisplayName("Simultaneous creations with one name give one secret")
    void simultaneousCreations() throws Exception {
        assumeTrue(data.hasMigrations(), "needs the unique index from V9");

        assertOneSuccess(runTogether(i -> () -> create("API_KEY", "value " + i)));

        assertThat(secretService.listSecrets(
                place.ownerId(), place.projectId(), place.environmentId(), SecretStatus.ACTIVE, "")).hasSize(1);
    }

    private SecretResponse create(String name, String value) {
        return secretService.createSecret(place.ownerId(), place.projectId(), place.environmentId(),
                new CreateSecretRequest(name, null, new SecretValue(value)));
    }

    private static void assertOneSuccess(List<Object> results) {
        assertThat(results).filteredOn(SecretResponse.class::isInstance).hasSize(1);
        assertThat(results).filteredOn(result -> result == HttpStatus.CONFLICT).hasSize(REQUESTS - 1);
    }

    /** Returns each request's result, or the status it failed with. */
    private static List<Object> runTogether(IntFunction<Callable<Object>> request) throws Exception {
        CountDownLatch start = new CountDownLatch(1);
        try (ExecutorService executor = Executors.newFixedThreadPool(REQUESTS)) {
            List<Future<Object>> futures = IntStream.range(0, REQUESTS).mapToObj(i -> executor.submit(() -> {
                start.await();
                try {
                    return request.apply(i).call();
                } catch (ApiException e) {
                    return (Object) e.getStatus();
                }
            })).toList();
            start.countDown();

            List<Object> results = new ArrayList<>();
            for (Future<Object> future : futures) {
                results.add(future.get());
            }
            return results;
        }
    }
}
