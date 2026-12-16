package ec.com.smx.bkp.inventory;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;

import ec.com.smx.bkp.inventory.entity.ChannelEntity;
import ec.com.smx.bkp.inventory.entity.MediaEntity;
import java.time.Instant;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.boot.jpa.test.autoconfigure.TestEntityManager;

@DataJpaTest
class MediaPersistenceIntegrationTest {
    @Autowired private TestEntityManager entityManager;

    @Test
    void persistsMediaWithItsChannelUuidAndAudit() {
        var channel = new ChannelEntity();
        channel.setCode("PV");
        channel.setName("Punto de venta");
        channel.setStatus(true);
        channel.setCreatedByUser("test-user");
        channel.setCreatedDate(Instant.parse("2026-01-01T00:00:00Z"));
        entityManager.persistAndFlush(channel);
        var media = new MediaEntity();
        media.setChannel(channel);
        media.setCode("FG");
        media.setName("Final de góndola");
        media.setInventoryModel("ACTIVO");
        media.setStatus(true);
        media.setCreatedByUser("test-user");
        media.setCreatedDate(Instant.parse("2026-01-01T00:00:00Z"));
        entityManager.persistAndFlush(media);
        var id = media.getId();
        var channelId = channel.getId();
        assertNotNull(id);
        assertEquals(7, id.version());
        entityManager.clear();
        var stored = entityManager.find(MediaEntity.class, id);
        assertEquals(channelId, stored.getChannel().getId());
        assertEquals("FG", stored.getCode());
        assertEquals("ACTIVO", stored.getInventoryModel());
        assertEquals("test-user", stored.getCreatedByUser());
    }
}
