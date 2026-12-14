package ec.com.smx.bkp.role.repository;

import ec.com.kruger.spring.orm.v3.repository.IQueryDslBaseRepository;
import ec.com.smx.bkp.role.entity.RoleEntity;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

/** UUID based persistence contract for roles. */
public interface IRoleRepository extends IQueryDslBaseRepository<RoleEntity> {
    /** Finds an active role by identifier and company code. */
    Optional<RoleEntity> findActiveById(UUID id, Integer companyCode);
    /** Lists active role records for the supplied company using pagination. */
    Page<RoleEntity> findActive(Integer companyCode, Pageable pageable);
    /** Flushes pending persistence changes. */
    void flush();
}
