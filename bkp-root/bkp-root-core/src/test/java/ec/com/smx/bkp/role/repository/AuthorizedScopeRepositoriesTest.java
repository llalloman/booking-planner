package ec.com.smx.bkp.role.repository;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.RETURNS_SELF;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import ec.com.smx.bkp.enterprise.repository.AuthorizedEnterpriseRepository;
import ec.com.smx.bkp.subsidiary.repository.AuthorizedSubsidiaryRepository;
import ec.com.smx.bkp.vo.enterprise.AuthorizedEnterpriseResponse;
import ec.com.smx.bkp.vo.role.Capability;
import ec.com.smx.bkp.vo.role.RoleScope;
import ec.com.smx.bkp.vo.subsidiary.AuthorizedSubsidiaryResponse;
import jakarta.persistence.EntityManager;
import jakarta.persistence.TypedQuery;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;

class AuthorizedScopeRepositoriesTest {
    @Test
    void rejectsUnpagedRequestsBeforeAccessingPersistence() {
        EntityManager manager = mock(EntityManager.class);
        assertThrows(IllegalArgumentException.class, () -> new AuthorizedEnterpriseRepository(manager)
                .findForCapability("subject", Capability.UNIT_READ, Pageable.unpaged()));
        assertThrows(IllegalArgumentException.class, () -> new AuthorizedSubsidiaryRepository(manager)
                .findForCapability("subject", UUID.randomUUID(), Capability.CAMPAIGN_READ, Pageable.unpaged()));
        verifyNoInteractions(manager);
    }

    @Test
    @SuppressWarnings("unchecked")
    void enterpriseQueriesBindSubjectAndCapabilityScope() {
        EntityManager manager = mock(EntityManager.class);
        TypedQuery<AuthorizedEnterpriseResponse> rows = mock(TypedQuery.class, RETURNS_SELF);
        TypedQuery<Long> count = mock(TypedQuery.class, RETURNS_SELF);
        when(manager.createQuery(anyString(), eq(AuthorizedEnterpriseResponse.class))).thenReturn(rows);
        when(manager.createQuery(anyString(), eq(Long.class))).thenReturn(count);
        when(rows.getResultList()).thenReturn(List.of());
        when(count.getSingleResult()).thenReturn(0L);
        new AuthorizedEnterpriseRepository(manager).findForCapability("subject", Capability.UNIT_READ, PageRequest.of(1, 10));
        for (TypedQuery<?> query : List.of(rows, count)) {
            verify(query).setParameter("subject", "subject");
            verify(query).setParameter("capability", Capability.UNIT_READ);
            verify(query).setParameter("enterpriseScope", RoleScope.ENTERPRISE);
            verify(query).setParameter("subsidiaryScope", RoleScope.SUBSIDIARY);
            verify(query).setParameter("allowSubsidiary", false);
        }
        verify(rows).setFirstResult(10);
        verify(rows).setMaxResults(10);
    }

    @Test
    @SuppressWarnings("unchecked")
    void subsidiaryQueriesBindEnterpriseAndSubject() {
        EntityManager manager = mock(EntityManager.class);
        TypedQuery<AuthorizedSubsidiaryResponse> rows = mock(TypedQuery.class, RETURNS_SELF);
        TypedQuery<Long> count = mock(TypedQuery.class, RETURNS_SELF);
        when(manager.createQuery(anyString(), eq(AuthorizedSubsidiaryResponse.class))).thenReturn(rows);
        when(manager.createQuery(anyString(), eq(Long.class))).thenReturn(count);
        when(rows.getResultList()).thenReturn(List.of());
        when(count.getSingleResult()).thenReturn(0L);
        UUID enterprise = UUID.randomUUID();
        new AuthorizedSubsidiaryRepository(manager).findForCapability("subject", enterprise, Capability.CAMPAIGN_READ, PageRequest.of(0, 10));
        for (TypedQuery<?> query : List.of(rows, count)) {
            verify(query).setParameter("subject", "subject");
            verify(query).setParameter("enterpriseId", enterprise);
            verify(query).setParameter("capability", Capability.CAMPAIGN_READ);
            verify(query).setParameter("enterpriseScope", RoleScope.ENTERPRISE);
            verify(query).setParameter("subsidiaryScope", RoleScope.SUBSIDIARY);
        }
    }
}
