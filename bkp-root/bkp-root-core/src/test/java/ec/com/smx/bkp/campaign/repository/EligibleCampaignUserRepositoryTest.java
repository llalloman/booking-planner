package ec.com.smx.bkp.campaign.repository;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.RETURNS_SELF;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import ec.com.smx.bkp.vo.campaign.EligibleCampaignUserResponse;
import ec.com.smx.bkp.vo.role.Capability;
import ec.com.smx.bkp.vo.role.RoleScope;
import jakarta.persistence.EntityManager;
import jakarta.persistence.TypedQuery;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;

class EligibleCampaignUserRepositoryTest {
    @Test
    void rejectsMissingEnterpriseAndUnboundedPaginationBeforeQueries() {
        EntityManager entityManager = mock(EntityManager.class);
        EligibleCampaignUserRepository repository = new EligibleCampaignUserRepository(entityManager);
        assertThrows(IllegalArgumentException.class, () -> repository.findEligible(null, null, null, PageRequest.of(0, 10)));
        assertThrows(IllegalArgumentException.class, () -> repository.findEligible(UUID.randomUUID(), null, null, Pageable.unpaged()));
        verifyNoInteractions(entityManager);
    }

    @Test
    @SuppressWarnings("unchecked")
    void bindsEnterpriseAndSubsidiaryAndEscapesSearchInBothQueries() {
        EntityManager entityManager = mock(EntityManager.class);
        TypedQuery<EligibleCampaignUserResponse> users = mock(TypedQuery.class, RETURNS_SELF);
        TypedQuery<Long> count = mock(TypedQuery.class, RETURNS_SELF);
        when(entityManager.createQuery(anyString(), eq(EligibleCampaignUserResponse.class))).thenReturn(users);
        when(entityManager.createQuery(anyString(), eq(Long.class))).thenReturn(count);
        when(users.getResultList()).thenReturn(List.of());
        when(count.getSingleResult()).thenReturn(0L);
        UUID enterprise = UUID.randomUUID();
        UUID subsidiary = UUID.randomUUID();
        new EligibleCampaignUserRepository(entityManager).findEligible(enterprise, subsidiary, " a!%_ ", PageRequest.of(1, 10));
        for (TypedQuery<?> query : List.of(users, count)) {
            verify(query).setParameter("enterpriseId", enterprise);
            verify(query).setParameter("subsidiaryId", subsidiary);
            verify(query).setParameter("enterpriseScope", RoleScope.ENTERPRISE);
            verify(query).setParameter("subsidiaryScope", RoleScope.SUBSIDIARY);
            verify(query).setParameter("capability", Capability.CAMPAIGN_READ);
            verify(query).setParameter("search", "%a!!!%!_%");
        }
        verify(users).setFirstResult(10);
        verify(users).setMaxResults(10);
    }

    @Test
    @SuppressWarnings("unchecked")
    void omitsSubsidiaryAndSearchParametersForEnterpriseOnly() {
        EntityManager entityManager = mock(EntityManager.class);
        TypedQuery<EligibleCampaignUserResponse> users = mock(TypedQuery.class, RETURNS_SELF);
        TypedQuery<Long> count = mock(TypedQuery.class, RETURNS_SELF);
        when(entityManager.createQuery(anyString(), eq(EligibleCampaignUserResponse.class))).thenReturn(users);
        when(entityManager.createQuery(anyString(), eq(Long.class))).thenReturn(count);
        when(users.getResultList()).thenReturn(List.of());
        when(count.getSingleResult()).thenReturn(0L);
        new EligibleCampaignUserRepository(entityManager).findEligible(UUID.randomUUID(), null, "  ", PageRequest.of(0, 10));
        for (TypedQuery<?> query : List.of(users, count)) {
            verify(query, never()).setParameter(eq("subsidiaryId"), org.mockito.ArgumentMatchers.any());
            verify(query, never()).setParameter(eq("subsidiaryScope"), org.mockito.ArgumentMatchers.any());
            verify(query, never()).setParameter(eq("search"), org.mockito.ArgumentMatchers.any());
        }
    }
}
