package ec.com.smx.bkp.user.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.RETURNS_SELF;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import jakarta.persistence.EntityManager;
import jakarta.persistence.TypedQuery;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

class UserIdentityGuardTest {
    @Test
    void refusesLockWithoutTransaction() {
        EntityManager manager = mock(EntityManager.class);
        assertThrows(IllegalStateException.class, () -> new UserIdentityGuard(manager).lock());
        verifyNoInteractions(manager);
    }

    @Test
    @SuppressWarnings("unchecked")
    void duplicateIdentityIsRejectedAndCurrentUserExcluded() {
        EntityManager manager = mock(EntityManager.class);
        TypedQuery<UUID> query = mock(TypedQuery.class, RETURNS_SELF);
        when(manager.createQuery(anyString(), eq(UUID.class))).thenReturn(query);
        when(query.getResultList()).thenReturn(List.of(UUID.randomUUID()));
        UUID current = UUID.randomUUID();
        ResponseStatusException error = assertThrows(ResponseStatusException.class,
                () -> new UserIdentityGuard(manager).requireAvailable("alice", "a@example.test", current));
        assertEquals(HttpStatus.CONFLICT, error.getStatusCode());
        verify(query).setParameter("username", "alice");
        verify(query).setParameter("email", "a@example.test");
        verify(query).setParameter("excludedUserId", current);
        verify(query).setMaxResults(1);
    }

    @Test
    @SuppressWarnings("unchecked")
    void availableIdentityDoesNotBindAnExcludedUser() {
        EntityManager manager = mock(EntityManager.class);
        TypedQuery<UUID> query = mock(TypedQuery.class, RETURNS_SELF);
        when(manager.createQuery(anyString(), eq(UUID.class))).thenReturn(query);
        when(query.getResultList()).thenReturn(List.of());
        new UserIdentityGuard(manager).requireAvailable("alice", "a@example.test", null);
        verify(query, never()).setParameter(eq("excludedUserId"), org.mockito.ArgumentMatchers.any());
    }
}
