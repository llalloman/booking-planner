package ec.com.smx.bkp.unit.repository;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.RETURNS_SELF;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import ec.com.smx.bkp.unit.entity.UnitEntity;
import jakarta.persistence.EntityManager;
import jakarta.persistence.TypedQuery;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;

class UnitRepositoryTest {
    @Test
    void rejectsInvalidPaginationBeforeQuerying() {
        EntityManager manager = mock(EntityManager.class);
        UnitRepository repository = new UnitRepository(manager);
        UUID enterprise = UUID.randomUUID();
        assertThrows(IllegalArgumentException.class, () -> repository.findActiveByEnterprise(enterprise, null, Pageable.unpaged()));
        assertThrows(IllegalArgumentException.class, () -> repository.findActiveByEnterprise(enterprise, null, PageRequest.of(0, 101)));
        verifyNoInteractions(manager);
    }

    @Test
    @SuppressWarnings("unchecked")
    void bindsEnterpriseAndEscapesSearchInBothQueries() {
        EntityManager manager = mock(EntityManager.class);
        TypedQuery<UnitEntity> rows = mock(TypedQuery.class, RETURNS_SELF);
        TypedQuery<Long> count = mock(TypedQuery.class, RETURNS_SELF);
        when(manager.createQuery(anyString(), eq(UnitEntity.class))).thenReturn(rows);
        when(manager.createQuery(anyString(), eq(Long.class))).thenReturn(count);
        when(rows.getResultList()).thenReturn(List.of());
        when(count.getSingleResult()).thenReturn(0L);
        UUID enterprise = UUID.randomUUID();
        new UnitRepository(manager).findActiveByEnterprise(enterprise, " a!%_ ", PageRequest.of(1, 10));
        for (TypedQuery<?> query : List.of(rows, count)) {
            verify(query).setParameter("enterpriseId", enterprise);
            verify(query).setParameter("search", "%a!!!%!_%");
        }
        verify(rows).setFirstResult(10);
        verify(rows).setMaxResults(10);
    }

    @Test
    @SuppressWarnings("unchecked")
    void bindsExcludedUnitForCodeUniqueness() {
        EntityManager manager = mock(EntityManager.class);
        TypedQuery<UUID> query = mock(TypedQuery.class, RETURNS_SELF);
        when(manager.createQuery(anyString(), eq(UUID.class))).thenReturn(query);
        when(query.getResultList()).thenReturn(List.of());
        UUID enterprise = UUID.randomUUID();
        UUID excluded = UUID.randomUUID();
        assertFalse(new UnitRepository(manager).codeExists(enterprise, "DAY", excluded));
        verify(query).setParameter("enterpriseId", enterprise);
        verify(query).setParameter("code", "DAY");
        verify(query).setParameter("excludedId", excluded);
        verify(query).setMaxResults(1);
    }
}
