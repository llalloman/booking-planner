package ec.com.smx.bkp.controller.preferences;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.sql.DriverManager;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.Callable;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.http.HttpStatus;
import org.springframework.aop.support.AopUtils;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;
import org.springframework.context.annotation.Configuration;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.DataSourceTransactionManager;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import org.springframework.transaction.annotation.EnableTransactionManagement;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.server.ResponseStatusException;

/** Exercises preferences SQL in an exclusively owned local PostgreSQL schema. */
@EnabledIfEnvironmentVariable(named = "BOOKING_TEST_POSTGRES", matches = "true")
class PreferencesPostgresIntegrationTest {
    @Test
    @Timeout(30)
    void concurrentUpdatesAndVersionLimitAreEnforcedInPostgres() throws Exception {
        String url = System.getenv("BOOKING_TEST_JDBC_URL");
        String user = System.getenv("BOOKING_TEST_DB_USER");
        String password = System.getenv("BOOKING_TEST_DB_PASSWORD");
        if (!"jdbc:postgresql://localhost:5432/booking3".equals(url) || user == null || password == null) {
            throw new IllegalStateException("La prueba requiere la base local de desarrollo configurada.");
        }
        String schema = "booking_pref_it_" + UUID.randomUUID().toString().replace("-", "");
        boolean created = false;
        try (var connection = DriverManager.getConnection(url, user, password)) {
            try {
                try (var statement = connection.createStatement()) {
                    statement.execute("CREATE SCHEMA " + schema);
                    created = true;
                }
                var source = new DriverManagerDataSource(url + "?currentSchema=" + schema, user, password);
                var jdbc = new JdbcTemplate(source);
                jdbc.execute("""
                        CREATE TABLE bkp_user_preferences (
                            company_code INTEGER NOT NULL, user_id VARCHAR(255) NOT NULL,
                            commercial_notifications BOOLEAN NOT NULL DEFAULT FALSE,
                            daily_summary BOOLEAN NOT NULL DEFAULT FALSE,
                            inventory_alerts BOOLEAN NOT NULL DEFAULT FALSE,
                            version INTEGER NOT NULL DEFAULT 0,
                            PRIMARY KEY (company_code, user_id), CHECK (version >= 0))
                        """);
                var service = new PreferencesService(jdbc);
                var identity = new PreferencesIdentity.Identity(12, "user-1");
                var other = new PreferencesIdentity.Identity(13, "user-1");
                service.save(identity, new PreferencesRequest(false, false, false, null));
                service.save(other, new PreferencesRequest(false, true, false, null));
                assertConcurrentUpdate(service, identity);
                assertSpringRollback(source, jdbc, identity);
                jdbc.update("UPDATE bkp_user_preferences SET version = ? WHERE company_code = ? AND user_id = ?",
                        Integer.MAX_VALUE, identity.companyCode(), identity.userId());
                var error = assertThrows(ResponseStatusException.class,
                        () -> service.save(identity, new PreferencesRequest(false, false, true, Integer.MAX_VALUE)));
                assertEquals(HttpStatus.CONFLICT, error.getStatusCode());
                assertEquals(new PreferencesResponse(true, false, false, Integer.MAX_VALUE), service.get(identity));
                assertEquals(new PreferencesResponse(false, true, false, 0), service.get(other));
            } finally {
                if (created) {
                    try (var statement = connection.createStatement()) {
                        statement.execute("DROP SCHEMA " + schema + " CASCADE");
                    }
                }
            }
            try (var query = connection.prepareStatement("SELECT count(*) FROM pg_namespace WHERE nspname = ?")) {
                query.setString(1, schema);
                try (var rows = query.executeQuery()) {
                    rows.next();
                    assertEquals(0, rows.getInt(1));
                }
            }
        }
    }

    @Configuration(proxyBeanMethods = false)
    @EnableTransactionManagement
    static class TransactionConfiguration { }

    private void assertSpringRollback(DriverManagerDataSource source, JdbcTemplate jdbc,
            PreferencesIdentity.Identity identity) {
        try (var context = new AnnotationConfigApplicationContext()) {
            context.register(TransactionConfiguration.class);
            context.registerBean(DataSourceTransactionManager.class, () -> new DataSourceTransactionManager(source));
            context.registerBean(PreferencesService.class, () -> new PreferencesService(jdbc));
            context.refresh();
            var managedService = context.getBean(PreferencesService.class);
            assertTrue(AopUtils.isAopProxy(managedService));
            var transaction = new TransactionTemplate(context.getBean(DataSourceTransactionManager.class));
            transaction.executeWithoutResult(status -> {
                var saved = managedService.save(identity, new PreferencesRequest(false, true, true, 1));
                assertEquals(new PreferencesResponse(false, true, true, 2), saved);
                status.setRollbackOnly();
            });
            assertEquals(new PreferencesResponse(true, false, false, 1), managedService.get(identity));
        }
    }

    private void assertConcurrentUpdate(PreferencesService service, PreferencesIdentity.Identity identity) throws Exception {
        var ready = new CountDownLatch(2);
        var start = new CountDownLatch(1);
        var executor = Executors.newFixedThreadPool(2);
        try {
            Callable<HttpStatus> update = () -> {
                ready.countDown();
                if (!start.await(5, TimeUnit.SECONDS)) throw new IllegalStateException("Inicio concurrente agotado");
                try {
                    service.save(identity, new PreferencesRequest(true, false, false, 0));
                    return HttpStatus.OK;
                } catch (ResponseStatusException ex) {
                    return HttpStatus.valueOf(ex.getStatusCode().value());
                }
            };
            var first = executor.submit(update);
            var second = executor.submit(update);
            if (!ready.await(5, TimeUnit.SECONDS)) throw new IllegalStateException("Preparación concurrente agotada");
            start.countDown();
            assertEquals(List.of(HttpStatus.OK, HttpStatus.CONFLICT).stream().sorted().toList(),
                    List.of(first.get(10, TimeUnit.SECONDS), second.get(10, TimeUnit.SECONDS)).stream().sorted().toList());
            assertEquals(new PreferencesResponse(true, false, false, 1), service.get(identity));
        } finally {
            start.countDown();
            executor.shutdownNow();
        }
    }
}
