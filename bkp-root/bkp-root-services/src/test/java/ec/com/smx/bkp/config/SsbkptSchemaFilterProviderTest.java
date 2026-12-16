package ec.com.smx.bkp.config;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import org.hibernate.mapping.Table;
import org.junit.jupiter.api.Test;

class SsbkptSchemaFilterProviderTest {
    @Test
    void allowsLocalChannelCreationAndUpdateWithoutAllowingDropOrOtherSchemas() {
        var filters = new SsbkptSchemaFilterProvider();
        Table local = mock(Table.class);
        when(local.getName()).thenReturn("ssbkptcanal");
        when(local.getSchema()).thenReturn("public");
        assertTrue(filters.getCreateFilter().includeTable(local));
        assertTrue(filters.getMigrateFilter().includeTable(local));
        assertFalse(filters.getDropFilter().includeTable(local));
        when(local.getSchema()).thenReturn("otro");
        assertFalse(filters.getCreateFilter().includeTable(local));
        assertFalse(filters.getMigrateFilter().includeTable(local));
    }

    @Test
    void allowsLocalMediaCreationAndUpdateWithoutAllowingDrop() {
        var filters = new SsbkptSchemaFilterProvider();
        Table local = mock(Table.class);
        when(local.getName()).thenReturn("ssbkptmedio");
        when(local.getSchema()).thenReturn("public");
        assertTrue(filters.getCreateFilter().includeTable(local));
        assertTrue(filters.getMigrateFilter().includeTable(local));
        assertFalse(filters.getDropFilter().includeTable(local));
    }

    @Test
    void allowsLocalChannelAttributeCreationAndUpdateWithoutAllowingDrop() {
        var filters = new SsbkptSchemaFilterProvider();
        Table local = mock(Table.class);
        when(local.getName()).thenReturn("ssbkptcanalatributo");
        when(local.getSchema()).thenReturn("public");
        assertTrue(filters.getCreateFilter().includeTable(local));
        assertTrue(filters.getMigrateFilter().includeTable(local));
        assertFalse(filters.getDropFilter().includeTable(local));
    }

    @Test
    void allowsLocalMediaContextCreationAndUpdateWithoutAllowingDrop() {
        var filters = new SsbkptSchemaFilterProvider();
        Table local = mock(Table.class);
        when(local.getName()).thenReturn("ssbkptmediocontexto");
        when(local.getSchema()).thenReturn("public");
        assertTrue(filters.getCreateFilter().includeTable(local));
        assertTrue(filters.getMigrateFilter().includeTable(local));
        assertFalse(filters.getDropFilter().includeTable(local));
    }

    @Test
    void allowsLocalVariantCreationAndUpdateWithoutAllowingDrop() {
        var filters = new SsbkptSchemaFilterProvider();
        Table local = mock(Table.class);
        when(local.getName()).thenReturn("ssbkptvariante");
        when(local.getSchema()).thenReturn("public");
        assertTrue(filters.getCreateFilter().includeTable(local));
        assertTrue(filters.getMigrateFilter().includeTable(local));
        assertFalse(filters.getDropFilter().includeTable(local));
    }
}
