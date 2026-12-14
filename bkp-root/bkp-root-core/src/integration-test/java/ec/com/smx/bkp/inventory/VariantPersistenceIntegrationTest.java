package ec.com.smx.bkp.inventory;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;

import ec.com.smx.bkp.common.entity.BookingAuditableEntity;
import ec.com.smx.bkp.common.service.CatalogDependencyGuard;
import ec.com.smx.bkp.country.entity.CountryEntity;
import ec.com.smx.bkp.enterprise.entity.EnterpriseEntity;
import ec.com.smx.bkp.inventory.entity.ChannelEntity;
import ec.com.smx.bkp.inventory.entity.MediaEntity;
import ec.com.smx.bkp.inventory.entity.VariantEntity;
import ec.com.smx.bkp.unit.entity.UnitEntity;
import java.time.Instant;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.boot.jpa.test.autoconfigure.TestEntityManager;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

@DataJpaTest
class VariantPersistenceIntegrationTest {
    @Autowired private TestEntityManager entityManager;

    @Test
    void persistsVariantWithMediaUuidAndAudit() {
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
        var variant = new VariantEntity();
        variant.setMedia(media);
        variant.setCode("V-01");
        variant.setName("Ejemplo");
        variant.setStatus(true);
        variant.setCreatedByUser("test-user");
        variant.setCreatedDate(createdAt);
        entityManager.persistAndFlush(variant);
        var id = variant.getId();
        var mediaId = media.getId();
        assertNotNull(id);
        assertEquals(7, id.version());
        entityManager.clear();
        var stored = entityManager.find(VariantEntity.class, id);
        assertEquals(mediaId, stored.getMedia().getId());
        assertEquals("V-01", stored.getCode());
        assertEquals("test-user", stored.getCreatedByUser());
    }

    @Test
    void persistsUnitReferenceAndRejectsActiveVariantAsDependent() {
        var country = new CountryEntity();
        country.setCode("EC");
        country.setName("Ecuador");
        country.setPhoneCode("593");
        audit(country);
        entityManager.persistAndFlush(country);

        var enterprise = new EnterpriseEntity();
        enterprise.setCompanyName("Empresa de prueba");
        enterprise.setCountry(country);
        enterprise.setPhone("000");
        enterprise.setComplaintsLimitAnswerTime(1);
        enterprise.setGoalSurveys(1);
        enterprise.setNpsGoalEnterprise(1);
        enterprise.setNpsGoalEstablishment(1);
        audit(enterprise);
        entityManager.persistAndFlush(enterprise);

        var unit = new UnitEntity();
        unit.setEnterprise(enterprise);
        unit.setCode("DIA");
        unit.setName("Día");
        unit.setIndivisible(true);
        audit(unit);
        entityManager.persistAndFlush(unit);

        var channel = new ChannelEntity();
        audit(channel);
        entityManager.persistAndFlush(channel);
        var media = new MediaEntity();
        media.setChannel(channel);
        audit(media);
        entityManager.persistAndFlush(media);
        var variant = new VariantEntity();
        variant.setMedia(media);
        variant.setUnit(unit);
        audit(variant);
        entityManager.persistAndFlush(variant);
        var unitId = unit.getId();
        var variantId = variant.getId();
        entityManager.clear();

        var stored = entityManager.find(VariantEntity.class, variantId);
        assertEquals(unitId, stored.getUnit().getId());
        var guard = new CatalogDependencyGuard(entityManager.getEntityManager());
        var storedUnit = entityManager.find(UnitEntity.class, unitId);
        var conflict = assertThrows(ResponseStatusException.class, () -> guard.assertNoActiveDependents(storedUnit));
        assertEquals(HttpStatus.CONFLICT, conflict.getStatusCode());
        stored.setStatus(false);
        entityManager.flush();
        guard.assertNoActiveDependents(storedUnit);
    }

    private static void audit(BookingAuditableEntity entity) {
        entity.setStatus(true);
        entity.setCreatedByUser("test-user");
        entity.setCreatedDate(Instant.parse("2026-01-01T00:00:00Z"));
    }
}
