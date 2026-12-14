package ec.com.smx.bkp.controller.preferences;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.List;
import java.util.UUID;
import java.util.concurrent.Callable;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import org.h2.jdbcx.JdbcDataSource;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.server.ResponseStatusException;

/** Exercises the existing JDBC statements against a private in-memory schema. */
class PreferencesPersistenceIntegrationTest {
    private JdbcTemplate jdbc;
    private PreferencesService service;
    private final PreferencesIdentity.Identity first = new PreferencesIdentity.Identity(12, "user-1");
    private final PreferencesIdentity.Identity otherCompany = new PreferencesIdentity.Identity(13, "user-1");

    @BeforeEach
    void createIsolatedSchema() {
        var dataSource = new JdbcDataSource();
        dataSource.setURL("jdbc:h2:mem:preferences_" + UUID.randomUUID().toString().replace("-", "")
                + ";DB_CLOSE_DELAY=-1");
        jdbc = new JdbcTemplate(dataSource);
        jdbc.execute("""
                CREATE TABLE bkp_user_preferences (
                    company_code INTEGER NOT NULL,
                    user_id VARCHAR(255) NOT NULL,
                    commercial_notifications BOOLEAN NOT NULL DEFAULT FALSE,
                    daily_summary BOOLEAN NOT NULL DEFAULT FALSE,
                    inventory_alerts BOOLEAN NOT NULL DEFAULT FALSE,
                    version INTEGER NOT NULL DEFAULT 0,
                    PRIMARY KEY (company_code, user_id),
                    CONSTRAINT ck_bkp_user_preferences_version CHECK (version >= 0)
                )
                """);
        service = new PreferencesService(jdbc);
    }

    @Test
    void preservesCompanyIsolationAndRejectsExhaustedVersion() {
        service.save(first, new PreferencesRequest(true, false, false, null));
        service.save(otherCompany, new PreferencesRequest(false, true, false, null));
        jdbc.update("UPDATE bkp_user_preferences SET version = ? WHERE company_code = ? AND user_id = ?",
                Integer.MAX_VALUE, first.companyCode(), first.userId());
        var error = assertThrows(ResponseStatusException.class,
                () -> service.save(first, new PreferencesRequest(false, false, true, Integer.MAX_VALUE)));
        assertEquals(HttpStatus.CONFLICT, error.getStatusCode());
        assertEquals(new PreferencesResponse(true, false, false, Integer.MAX_VALUE), service.get(first));
        assertEquals(new PreferencesResponse(false, true, false, 0), service.get(otherCompany));
    }

    @Test
    void duplicateCreateIsAConflictAndLastVersionRemainsReadable() {
        service.save(first, new PreferencesRequest(false, false, false, null));
        var duplicate = assertThrows(ResponseStatusException.class,
                () -> service.save(first, new PreferencesRequest(true, true, true, null)));
        assertEquals(HttpStatus.CONFLICT, duplicate.getStatusCode());
        jdbc.update("UPDATE bkp_user_preferences SET version = ? WHERE company_code = ? AND user_id = ?",
                Integer.MAX_VALUE - 1, first.companyCode(), first.userId());
        assertEquals(new PreferencesResponse(true, false, false, Integer.MAX_VALUE),
                service.save(first, new PreferencesRequest(true, false, false, Integer.MAX_VALUE - 1)));
        assertEquals(new PreferencesResponse(true, false, false, Integer.MAX_VALUE), service.get(first));
    }

    @Test
    @Timeout(20)
    void simultaneousUpdatesWithTheSameVersionCommitOnlyOnce() throws Exception {
        service.save(first, new PreferencesRequest(false, false, false, null));
        var ready = new CountDownLatch(2);
        var start = new CountDownLatch(1);
        var executor = Executors.newFixedThreadPool(2);
        try {
            Callable<HttpStatus> update = () -> {
                ready.countDown();
                if (!start.await(5, TimeUnit.SECONDS)) throw new IllegalStateException("Inicio concurrente agotado");
                try {
                    service.save(first, new PreferencesRequest(true, false, false, 0));
                    return HttpStatus.OK;
                } catch (ResponseStatusException ex) {
                    return HttpStatus.valueOf(ex.getStatusCode().value());
                }
            };
            var firstUpdate = executor.submit(update);
            var secondUpdate = executor.submit(update);
            if (!ready.await(5, TimeUnit.SECONDS)) throw new IllegalStateException("Preparación concurrente agotada");
            start.countDown();
            assertEquals(List.of(HttpStatus.OK, HttpStatus.CONFLICT).stream().sorted().toList(),
                    List.of(firstUpdate.get(10, TimeUnit.SECONDS), secondUpdate.get(10, TimeUnit.SECONDS)).stream().sorted().toList());
            assertEquals(new PreferencesResponse(true, false, false, 1), service.get(first));
        } finally {
            start.countDown();
            executor.shutdownNow();
        }
    }
}
