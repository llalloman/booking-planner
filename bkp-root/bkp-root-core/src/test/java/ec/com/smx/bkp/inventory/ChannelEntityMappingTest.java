package ec.com.smx.bkp.inventory;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;

import ec.com.smx.bkp.common.entity.BookingAuditableEntity;
import ec.com.smx.bkp.inventory.entity.ChannelEntity;
import ec.com.smx.bkp.inventory.entity.ChannelAttributeEntity;
import ec.com.smx.bkp.inventory.entity.MediaContextEntity;
import ec.com.smx.bkp.inventory.entity.MediaEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.util.UUID;
import org.hibernate.annotations.UuidGenerator;
import org.junit.jupiter.api.Test;

class ChannelEntityMappingTest {
    @Test
    void mapsChannelIdentityAndAuditWithoutDeclaringBusinessUniqueness() throws Exception {
        assertEquals("ssbkptcanal", ChannelEntity.class.getAnnotation(Table.class).name());
        assertEquals(0, ChannelEntity.class.getAnnotation(Table.class).uniqueConstraints().length);
        assertEquals(BookingAuditableEntity.class, ChannelEntity.class.getSuperclass());
        var identifier = ChannelEntity.class.getDeclaredField("id");
        assertEquals(UUID.class, identifier.getType());
        assertNotNull(identifier.getAnnotation(Id.class));
        assertEquals(UuidGenerator.Style.VERSION_7, identifier.getAnnotation(UuidGenerator.class).style());
        assertEquals("canal_uuid", identifier.getAnnotation(Column.class).name());
        assertFalse(identifier.getAnnotation(Column.class).updatable());
        assertNotNull(ChannelEntity.class.getDeclaredField("code").getAnnotation(Column.class));
        assertNotNull(ChannelEntity.class.getDeclaredField("name").getAnnotation(Column.class));
    }

    @Test
    void declaresIndexesForInventoryParentReferences() {
        assertEquals("canal_uuid", ChannelAttributeEntity.class.getAnnotation(Table.class).indexes()[0].columnList());
        assertEquals("canal_uuid", MediaEntity.class.getAnnotation(Table.class).indexes()[0].columnList());
        assertEquals("medio_uuid", MediaContextEntity.class.getAnnotation(Table.class).indexes()[0].columnList());
        assertFalse(ChannelAttributeEntity.class.getAnnotation(Table.class).indexes()[0].unique());
        assertFalse(MediaEntity.class.getAnnotation(Table.class).indexes()[0].unique());
        assertFalse(MediaContextEntity.class.getAnnotation(Table.class).indexes()[0].unique());
    }
}
