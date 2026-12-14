package ec.com.smx.bkp.user.service;

import jakarta.persistence.EntityManager;
import jakarta.persistence.TypedQuery;
import java.sql.Connection;
import java.util.UUID;
import org.hibernate.Session;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.web.server.ResponseStatusException;

/** Serializes identity changes made through the local PostgreSQL application. */
@Component
public class UserIdentityGuard {
    private final EntityManager entityManager;

    /** Creates the user identity guard with the supplied collaborators. */
    public UserIdentityGuard(EntityManager entityManager) {
        this.entityManager = entityManager;
    }

    /** Acquires a transaction-scoped lock under the required isolation level. */
    public void lock() {
        if (!TransactionSynchronizationManager.isActualTransactionActive()) {
            throw new IllegalStateException("User identity coordination requires a transaction");
        }
        int isolation = entityManager.unwrap(Session.class).doReturningWork(Connection::getTransactionIsolation);
        if (isolation != Connection.TRANSACTION_READ_COMMITTED) {
            throw new IllegalStateException("User identity coordination requires READ COMMITTED isolation");
        }
        entityManager.createNativeQuery("SELECT 1 FROM (SELECT pg_advisory_xact_lock(1886084201)) AS locked")
                .getSingleResult();
    }

    /** Rejects a username or email already used by another user. */
    public void requireAvailable(String username, String email, UUID excludedUserId) {
        String exclusion = excludedUserId == null ? "" : " and u.id <> :excludedUserId";
        TypedQuery<UUID> query = entityManager.createQuery("select u.id from UserEntity u where "
                + "(lower(u.username) = lower(:username) or lower(u.email) = lower(:email))" + exclusion, UUID.class)
                .setParameter("username", username).setParameter("email", email).setMaxResults(1);
        if (excludedUserId != null) {
            query.setParameter("excludedUserId", excludedUserId);
        }
        if (!query.getResultList().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Existing user requires administrative identity review");
        }
    }
}
