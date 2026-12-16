package ec.com.smx.bkp.role.repository;

import ec.com.smx.bkp.role.entity.RoleCapabilityEntity;
import ec.com.smx.bkp.vo.role.Capability;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

/** Persistence operations for role capabilities. */
public interface IRoleCapabilityRepository {
    /** Lists active capabilities for a role using pagination. */
    Page<RoleCapabilityEntity> findActiveByRole(UUID roleId, Pageable pageable);
    /** Finds an active capability assignment by role and identifier. */
    Optional<RoleCapabilityEntity> findActive(UUID roleId, UUID id);
    /** Checks whether a role has an active capability assignment. */
    boolean existsActive(UUID roleId, Capability capability);
    /** Persists the supplied capability assignment. */
    void save(RoleCapabilityEntity entity);
    /** Flushes pending persistence changes. */
    void flush();
}
