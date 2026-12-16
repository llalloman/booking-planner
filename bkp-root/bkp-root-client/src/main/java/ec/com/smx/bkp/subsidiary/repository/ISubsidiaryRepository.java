package ec.com.smx.bkp.subsidiary.repository;

import ec.com.kruger.spring.orm.v3.repository.IQueryDslBaseRepository;
import ec.com.smx.bkp.subsidiary.entity.SubsidiaryEntity;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

/** Persistence operations for subsidiaries. */
public interface ISubsidiaryRepository extends IQueryDslBaseRepository<SubsidiaryEntity> {
    /** Finds an active subsidiary by identifier. */
    Optional<SubsidiaryEntity> findActive(UUID id);
    /** Lists active subsidiaries for an enterprise using pagination. */
    Page<SubsidiaryEntity> findActiveByEnterprise(UUID enterpriseId, Pageable pageable);
    /** Flushes pending persistence changes. */
    void flush();
}
