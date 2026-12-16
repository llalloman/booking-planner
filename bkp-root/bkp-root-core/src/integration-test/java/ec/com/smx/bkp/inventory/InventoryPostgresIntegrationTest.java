package ec.com.smx.bkp.inventory;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import ec.com.smx.bkp.country.entity.CountryEntity;
import ec.com.smx.bkp.enterprise.entity.EnterpriseEntity;
import ec.com.smx.bkp.inventory.entity.ChannelAttributeEntity;
import ec.com.smx.bkp.inventory.entity.ChannelEntity;
import ec.com.smx.bkp.inventory.entity.MediaContextEntity;
import ec.com.smx.bkp.inventory.entity.MediaEntity;
import ec.com.smx.bkp.inventory.entity.VariantEntity;
import ec.com.smx.bkp.unit.entity.UnitEntity;
import java.sql.DriverManager;
import java.time.Instant;
import java.util.UUID;
import org.hibernate.cfg.Configuration;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;

/** Exercises Hibernate in a fresh local PostgreSQL schema owned by this test. */
@EnabledIfEnvironmentVariable(named = "BOOKING_TEST_POSTGRES", matches = "true")
class InventoryPostgresIntegrationTest {
    @Test
    void createsInventoryMappingsAndUuidForeignKeysInIsolatedSchema() throws Exception {
        String url = System.getenv("BOOKING_TEST_JDBC_URL");
        String user = System.getenv("BOOKING_TEST_DB_USER");
        String password = System.getenv("BOOKING_TEST_DB_PASSWORD");
        if (!"jdbc:postgresql://localhost:5432/booking3".equals(url) || user == null || password == null) {
            throw new IllegalStateException("La prueba requiere la base local de desarrollo configurada.");
        }
        String schema = "booking_it_" + UUID.randomUUID().toString().replace("-", "");
        boolean created = false;
        try (var connection = DriverManager.getConnection(url, user, password)) {
            try {
                try (var statement = connection.createStatement()) {
                    statement.execute("CREATE SCHEMA " + schema);
                    created = true;
                }
                var config = new Configuration();
                config.addAnnotatedClass(CountryEntity.class).addAnnotatedClass(EnterpriseEntity.class)
                        .addAnnotatedClass(UnitEntity.class).addAnnotatedClass(ChannelEntity.class)
                        .addAnnotatedClass(ChannelAttributeEntity.class).addAnnotatedClass(MediaEntity.class)
                        .addAnnotatedClass(MediaContextEntity.class).addAnnotatedClass(VariantEntity.class);
                config.setProperty("hibernate.connection.url", url);
                config.setProperty("hibernate.connection.username", user);
                config.setProperty("hibernate.connection.password", password);
                config.setProperty("hibernate.default_schema", schema);
                config.setProperty("hibernate.hbm2ddl.auto", "create-drop");
                config.setProperty("hibernate.hbm2ddl.halt_on_error", "true");
                try (var factory = config.buildSessionFactory()) {
                    UUID mediaId;
                    try (var session = factory.openSession()) {
                        var tx = session.beginTransaction();
                        var channel = new ChannelEntity();
                        channel.setStatus(true);
                        channel.setCreatedByUser("test-user");
                        channel.setCreatedDate(Instant.parse("2026-01-01T00:00:00Z"));
                        session.persist(channel);
                        var media = new MediaEntity();
                        media.setChannel(channel);
                        media.setStatus(true);
                        media.setCreatedByUser("test-user");
                        media.setCreatedDate(Instant.parse("2026-01-01T00:00:00Z"));
                        session.persist(media);
                        tx.commit();
                        mediaId = media.getId();
                        assertNotNull(mediaId);
                        assertEquals(7, mediaId.version());
                    }
                    try (var session = factory.openSession()) {
                        assertNotNull(session.find(MediaEntity.class, mediaId).getChannel().getId());
                    }
                    try (var query = connection.prepareStatement("""
                            SELECT data_type FROM information_schema.columns
                            WHERE table_schema = ? AND table_name = 'ssbkptmedio' AND column_name = 'canal_uuid'
                            """)) {
                        query.setString(1, schema);
                        try (var result = query.executeQuery()) {
                            assertTrue(result.next());
                            assertEquals("uuid", result.getString(1));
                        }
                    }
                    try (var query = connection.prepareStatement("""
                            SELECT COUNT(*) FROM information_schema.table_constraints
                            WHERE constraint_schema = ? AND constraint_type = 'FOREIGN KEY'
                              AND table_name IN ('ssbkptcanalatributo', 'ssbkptmedio',
                                                 'ssbkptmediocontexto', 'ssbkptvariante')
                            """)) {
                        query.setString(1, schema);
                        try (var result = query.executeQuery()) {
                            assertTrue(result.next());
                            assertEquals(5, result.getInt(1));
                        }
                    }
                    try (var query = connection.prepareStatement("""
                            SELECT COUNT(*) FROM pg_indexes WHERE schemaname = ?
                              AND indexname IN ('ix_channel_attribute_channel', 'ix_media_channel',
                                                'ix_media_context_media', 'ix_variant_media', 'ix_variant_unit')
                            """)) {
                        query.setString(1, schema);
                        try (var result = query.executeQuery()) {
                            assertTrue(result.next());
                            assertEquals(5, result.getInt(1));
                        }
                    }
                }
            } finally {
                if (created) {
                    try (var statement = connection.createStatement()) {
                        statement.execute("DROP SCHEMA " + schema + " CASCADE");
                    }
                }
            }
        }
    }
}
