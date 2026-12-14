package ec.com.smx.bkp.enterprise.repository;

import ec.com.kruger.spring.orm.v3.repository.IQueryDslBaseRepository;
import ec.com.smx.bkp.enterprise.entity.EnterpriseEntity;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

/** UUID based persistence contract for enterprise. */
public interface IEnterpriseRepository extends IQueryDslBaseRepository<EnterpriseEntity> {
    /** Finds an active enterprise by identifier and company code. */
    Optional<EnterpriseEntity> findActiveById(UUID id, Integer companyCode);
    /** Lists active enterprise records for the supplied company using pagination. */
    Page<EnterpriseEntity> findActive(Integer companyCode, Pageable pageable);
    /** Finds an active enterprise by identifier without a company filter. */
    Optional<EnterpriseEntity> findGlobalActiveById(UUID id);
    /** Lists active enterprise records without a company filter using pagination. */
    Page<EnterpriseEntity> findGlobalActive(Pageable pageable);
    /** Flushes pending persistence changes. */
    void flush();
}
