package ec.com.smx.bkp.role.repository;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.RETURNS_SELF;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import ec.com.smx.bkp.vo.role.RoleScope;
import jakarta.persistence.EntityManager;
import jakarta.persistence.TypedQuery;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.data.domain.Pageable;

class RoleRepositoriesTest {
    @Test
    void bothRepositoriesRejectUnpagedQueries() {
        EntityManager manager = mock(EntityManager.class);
        UUID id = UUID.randomUUID();
        assertThrows(IllegalArgumentException.class, () -> new RoleCapabilityRepository(manager).findActiveByRole(id, Pageable.unpaged()));
        assertThrows(IllegalArgumentException.class, () -> new UserRoleAssignmentRepository(manager).findActiveByUser(id, Pageable.unpaged()));
        verifyNoInteractions(manager);
    }

    @Test
    @SuppressWarnings("unchecked")
    void assignmentLookupBindsSubsidiaryWhenPresent() {
        EntityManager manager = mock(EntityManager.class);
        TypedQuery<Integer> query = mock(TypedQuery.class, RETURNS_SELF);
        when(manager.createQuery(anyString(), eq(Integer.class))).thenReturn(query);
        when(query.getResultList()).thenReturn(List.of());
        UUID user = UUID.randomUUID();
        UUID role = UUID.randomUUID();
        UUID subsidiary = UUID.randomUUID();
        assertFalse(new UserRoleAssignmentRepository(manager).existsActive(user, role, RoleScope.SUBSIDIARY, subsidiary));
        verify(query).setParameter("userId", user);
        verify(query).setParameter("roleId", role);
        verify(query).setParameter("scope", RoleScope.SUBSIDIARY);
        verify(query).setParameter("subsidiaryId", subsidiary);
        verify(query).setMaxResults(1);
    }

    @Test
    @SuppressWarnings("unchecked")
    void enterpriseLookupDoesNotBindSubsidiary() {
        EntityManager manager = mock(EntityManager.class);
        TypedQuery<Integer> query = mock(TypedQuery.class, RETURNS_SELF);
        when(manager.createQuery(anyString(), eq(Integer.class))).thenReturn(query);
        when(query.getResultList()).thenReturn(List.of());
        assertFalse(new UserRoleAssignmentRepository(manager).existsActive(UUID.randomUUID(), UUID.randomUUID(), RoleScope.ENTERPRISE, null));
        verify(query, never()).setParameter(eq("subsidiaryId"), org.mockito.ArgumentMatchers.any());
    }
}
