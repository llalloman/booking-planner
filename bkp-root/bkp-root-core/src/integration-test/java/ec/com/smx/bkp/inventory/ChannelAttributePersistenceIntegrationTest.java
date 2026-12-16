package ec.com.smx.bkp.inventory;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;

import ec.com.smx.bkp.inventory.entity.ChannelAttributeEntity;
import ec.com.smx.bkp.inventory.entity.ChannelEntity;
import java.time.Instant;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.boot.jpa.test.autoconfigure.TestEntityManager;

@DataJpaTest
class ChannelAttributePersistenceIntegrationTest {
    @Autowired private TestEntityManager entityManager;

    @Test
    void persistsChannelAttributeWithUuidAndChannelReference() {
        var channel = new ChannelEntity();
        channel.setCode("PV");
        channel.setName("Punto de venta");
        channel.setStatus(true);
        channel.setCreatedByUser("test-user");
        channel.setCreatedDate(Instant.parse("2026-01-01T00:00:00Z"));
        entityManager.persistAndFlush(channel);
        var attribute = new ChannelAttributeEntity();
        attribute.setChannel(channel);
        attribute.setLabel("Etiqueta");
        attribute.setStatus(true);
        attribute.setCreatedByUser("test-user");
        attribute.setCreatedDate(Instant.parse("2026-01-01T00:00:00Z"));
        entityManager.persistAndFlush(attribute);
        var id = attribute.getId();
        var channelId = channel.getId();
        assertNotNull(id);
        assertEquals(7, id.version());
        entityManager.clear();
        var stored = entityManager.find(ChannelAttributeEntity.class, id);
        assertEquals(channelId, stored.getChannel().getId());
        assertEquals("Etiqueta", stored.getLabel());
        assertEquals("test-user", stored.getCreatedByUser());
    }
}
