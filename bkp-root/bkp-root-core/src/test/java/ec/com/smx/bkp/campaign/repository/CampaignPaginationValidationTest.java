package ec.com.smx.bkp.campaign.repository;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.RETURNS_SELF;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.mockito.Mockito.verifyNoInteractions;

import ec.com.smx.bkp.campaign.entity.CampaignContactEntity;
import ec.com.smx.bkp.campaign.entity.CampaignEntity;
import ec.com.smx.bkp.campaign.entity.CampaignParticipantEntity;
import jakarta.persistence.EntityManager;
import jakarta.persistence.TypedQuery;
import java.util.List;
import java.util.function.BiFunction;
import org.junit.jupiter.api.Test;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

class CampaignPaginationValidationTest {
    @Test
    void rejectsInvalidContactPaginationBeforeQuerying() {
        EntityManager entityManager = mock(EntityManager.class);
        CampaignContactRepository repository = new CampaignContactRepository(entityManager);
        CampaignEntity campaign = mock(CampaignEntity.class);
        for (Pageable page : invalidPages()) {
            assertThrows(IllegalArgumentException.class, () -> repository.findActive(campaign, page));
        }
        verifyNoInteractions(entityManager);
    }

    @Test
    void rejectsInvalidParticipantPaginationBeforeQuerying() {
        EntityManager entityManager = mock(EntityManager.class);
        CampaignParticipantRepository repository = new CampaignParticipantRepository(entityManager);
        CampaignEntity campaign = mock(CampaignEntity.class);
        for (Pageable page : invalidPages()) {
            assertThrows(IllegalArgumentException.class, () -> repository.findActive(campaign, page));
        }
        verifyNoInteractions(entityManager);
    }

    @Test
    void paginatesContactsWithinTheRequestedCampaign() {
        EntityManager entityManager = mock(EntityManager.class);
        CampaignContactRepository repository = new CampaignContactRepository(entityManager);
        verifyPage(entityManager, CampaignContactEntity.class, repository::findActive);
    }

    @Test
    void paginatesParticipantsWithinTheRequestedCampaign() {
        EntityManager entityManager = mock(EntityManager.class);
        CampaignParticipantRepository repository = new CampaignParticipantRepository(entityManager);
        verifyPage(entityManager, CampaignParticipantEntity.class, repository::findActive);
    }

    @SuppressWarnings("unchecked")
    private <T> void verifyPage(EntityManager entityManager, Class<T> entityType,
            BiFunction<CampaignEntity, Pageable, Page<T>> findPage) {
        TypedQuery<T> query = mock(TypedQuery.class, RETURNS_SELF);
        TypedQuery<Long> countQuery = mock(TypedQuery.class, RETURNS_SELF);
        CampaignEntity campaign = mock(CampaignEntity.class);
        T entity = mock(entityType);
        when(entityManager.createQuery(anyString(), org.mockito.ArgumentMatchers.eq(entityType))).thenReturn(query);
        when(entityManager.createQuery(anyString(), org.mockito.ArgumentMatchers.eq(Long.class))).thenReturn(countQuery);
        when(query.getResultList()).thenReturn(List.of(entity));
        when(countQuery.getSingleResult()).thenReturn(21L);

        Page<T> result = findPage.apply(campaign, PageRequest.of(1, 10));

        verify(query).setParameter("campaign", campaign);
        verify(countQuery).setParameter("campaign", campaign);
        verify(query).setFirstResult(10);
        verify(query).setMaxResults(10);
        assertEquals(List.of(entity), result.getContent());
        assertEquals(21L, result.getTotalElements());
    }

    private List<Pageable> invalidPages() {
        return List.of(Pageable.unpaged(), PageRequest.of(0, 101),
                PageRequest.of(0, 10, Sort.by("id")), PageRequest.of(Integer.MAX_VALUE, 2));
    }
}
