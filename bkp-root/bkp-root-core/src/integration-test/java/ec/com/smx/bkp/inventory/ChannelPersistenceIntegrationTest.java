package ec.com.smx.bkp.inventory;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;

import ec.com.smx.bkp.inventory.entity.ChannelEntity;
import java.time.Instant;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.boot.jpa.test.autoconfigure.TestEntityManager;

@DataJpaTest
class ChannelPersistenceIntegrationTest {
    @Autowired private TestEntityManager entityManager;

    @Test
    void persistsAndUpdatesChannelWithUuidAndVersion() {
        var channel = new ChannelEntity();
        channel.setCode("PV");
        channel.setName("Punto de venta");
        channel.setStatus(true);
        channel.setCreatedByUser("test-user");
        channel.setCreatedDate(Instant.parse("2026-01-01T00:00:00Z"));
        entityManager.persistAndFlush(channel);
        var id = channel.getId();
        var version = channel.getVersion();
        assertNotNull(id);
        assertEquals(7, id.version());
        assertNotNull(version);
        entityManager.clear();

        var stored = entityManager.find(ChannelEntity.class, id);
        assertEquals("PV", stored.getCode());
        assertEquals("test-user", stored.getCreatedByUser());
        stored.setName("Punto de venta actualizado");
        entityManager.flush();
        entityManager.clear();

        var updated = entityManager.find(ChannelEntity.class, id);
        assertEquals("Punto de venta actualizado", updated.getName());
        assertEquals(version + 1, updated.getVersion());
    }
}
