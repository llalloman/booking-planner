package ec.com.smx.bkp.user.service;

import ec.com.smx.bkp.common.service.CatalogContext;
import ec.com.smx.bkp.common.service.CorporateAudit;
import ec.com.smx.bkp.user.entity.UserEntity;
import ec.com.smx.bkp.vo.user.UserResponse;
import jakarta.persistence.EntityManager;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

/** First-login provisioning in PostgreSQL, serialized across application instances. */
@Service
public class CurrentUserProfileService implements ICurrentUserProfileService {
    private static final int MAX_UNIQUE_MATCHES = 1;
    private final EntityManager entityManager;
    private final UserIdentityGuard identityGuard;

    /** Creates the current user profile service with the supplied collaborators. */
    public CurrentUserProfileService(EntityManager entityManager, UserIdentityGuard identityGuard) {
        this.entityManager = entityManager;
        this.identityGuard = identityGuard;
    }

    @Override
    @Transactional
    public CurrentUserProfileResult resolve(CurrentUserIdentity identity) {
        requireText(identity.subject(), 255, "subject");
        requireText(identity.remoteAddress(), 45, "remote address");
        ensureIdentityIndex();
        Optional<CurrentUserProfileResult> existing = existingProfile(identity.subject());
        if (existing.isPresent()) {
            return existing.get();
        }

        // Recheck after locking: another request may have created the same profile while this one waited.
        identityGuard.lock();
        ensureIdentityIndex();
        existing = existingProfile(identity.subject());
        if (existing.isPresent()) {
            return existing.get();
        }
        requireText(identity.username(), 1024, "preferred_username");
        requireText(identity.email(), 1024, "email");
        requireText(identity.name(), 1024, "name");
        identityGuard.requireAvailable(identity.username(), identity.email(), null);
        UserEntity user = new UserEntity();
        user.setIdentitySubject(identity.subject());
        user.setUsername(identity.username());
        user.setEmail(identity.email());
        user.setName(identity.name());
        user.setBusy(false);
        CorporateAudit.created(user, new CatalogContext(null, identity.subject(), identity.remoteAddress()), Instant.now());
        entityManager.persist(user);
        entityManager.flush();
        return new CurrentUserProfileResult(response(user), true);
    }

    private Optional<CurrentUserProfileResult> existingProfile(String subject) {
        List<UserEntity> matches = entityManager.createQuery(
                "select u from UserEntity u where u.identitySubject = :subject", UserEntity.class)
                .setParameter("subject", subject).setMaxResults(2).getResultList();
        if (matches.size() > MAX_UNIQUE_MATCHES) {
            throw error(HttpStatus.CONFLICT, "Duplicate identity records require administrative review");
        }
        if (!matches.isEmpty()) {
            UserEntity user = matches.get(0);
            if (!Boolean.TRUE.equals(user.getStatus())) {
                throw error(HttpStatus.FORBIDDEN, "User profile is inactive");
            }
            return Optional.of(new CurrentUserProfileResult(response(user), false));
        }
        return Optional.empty();
    }

    private void ensureIdentityIndex() {
        Number count = (Number) entityManager.createNativeQuery("""
                SELECT count(*) FROM pg_catalog.pg_index i
                JOIN pg_catalog.pg_class t ON t.oid = i.indrelid
                JOIN pg_catalog.pg_namespace n ON n.oid = t.relnamespace
                WHERE n.nspname = 'public' AND t.relname = 'ssbkptusuario'
                  AND i.indisunique AND i.indisvalid AND i.indnkeyatts = 1
                  AND pg_get_indexdef(i.indexrelid, 1, true) = 'identity_subject'
                  AND (i.indpred IS NULL OR pg_get_expr(i.indpred, i.indrelid) = '(identity_subject IS NOT NULL)')
                """).getSingleResult();
        if (count.longValue() == 0) {
            throw error(HttpStatus.SERVICE_UNAVAILABLE, "User identity uniqueness is not configured");
        }
    }

    private static void requireText(String value, int maxLength, String field) {
        if (value == null || value.isBlank() || value.length() > maxLength) {
            throw error(HttpStatus.BAD_REQUEST, "Missing or invalid " + field);
        }
    }

    private static UserResponse response(UserEntity user) {
        return new UserResponse(user.getId(), user.getVersion(), user.getUsername(), user.getEmail(),
                user.getName(), user.getBusy(), user.getIdentitySubject(), CorporateAudit.response(user));
    }

    private static ResponseStatusException error(HttpStatus status, String message) {
        return new ResponseStatusException(status, message);
    }
}
