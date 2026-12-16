package ec.com.smx.bkp.inventory;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;

import ec.com.smx.bkp.inventory.entity.ChannelEntity;
import ec.com.smx.bkp.inventory.entity.MediaContextEntity;
import ec.com.smx.bkp.inventory.entity.MediaEntity;
import java.time.Instant;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.boot.jpa.test.autoconfigure.TestEntityManager;

@DataJpaTest
class MediaContextPersistenceIntegrationTest {
    @Autowired private TestEntityManager entityManager;

    @Test
    void persistsContextTypeUnderMediaWithUuidAndAudit() {
        var createdAt = Instant.parse("2026-01-01T00:00:00Z");
        var channel = new ChannelEntity();
        channel.setStatus(true);
        channel.setCreatedByUser("test-user");
        channel.setCreatedDate(createdAt);
        entityManager.persistAndFlush(channel);
        var media = new MediaEntity();
        media.setChannel(channel);
        media.setStatus(true);
        media.setCreatedByUser("test-user");
        media.setCreatedDate(createdAt);
        entityManager.persistAndFlush(media);
        var context = new MediaContextEntity();
        context.setMedia(media);
        context.setContextType("PLATAFORMA");
        context.setStatus(true);
        context.setCreatedByUser("test-user");
        context.setCreatedDate(createdAt);
        entityManager.persistAndFlush(context);
        var id = context.getId();
        var mediaId = media.getId();
        assertNotNull(id);
        assertEquals(7, id.version());
        entityManager.clear();
        var stored = entityManager.find(MediaContextEntity.class, id);
        assertEquals(mediaId, stored.getMedia().getId());
        assertEquals("PLATAFORMA", stored.getContextType());
        assertEquals("test-user", stored.getCreatedByUser());
    }
}
