package ec.com.smx.bkp.role.repository;

import ec.com.smx.bkp.role.entity.UserRoleAssignmentEntity;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import ec.com.smx.bkp.vo.role.RoleScope;

/** Persistence operations for user role assignments. */
public interface IUserRoleAssignmentRepository {
    /** Lists active role assignments for a user using pagination. */
    Page<UserRoleAssignmentEntity> findActiveByUser(UUID userId, Pageable pageable);
    /** Finds an active assignment by user and identifier. */
    Optional<UserRoleAssignmentEntity> findActive(UUID userId, UUID id);
    /** Checks for an active assignment matching the user, role and scope. */
    boolean existsActive(UUID userId, UUID roleId, RoleScope scope, UUID subsidiaryId);
    /** Persists the supplied role assignment. */
    void save(UserRoleAssignmentEntity entity);
    /** Flushes pending persistence changes. */
    void flush();
}
