package ec.com.smx.bkp.establishment.repository;

import ec.com.kruger.spring.orm.v3.repository.IQueryDslBaseRepository;
import ec.com.smx.bkp.establishment.entity.EstablishmentEntity;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

/** Persistence contract for establishment. */
public interface IEstablishmentRepository extends IQueryDslBaseRepository<EstablishmentEntity> {
    /** Finds an active establishment by identifier and company code. */
    Optional<EstablishmentEntity> findActiveById(UUID id, Integer companyCode);
    /** Lists active establishment records for the supplied company using pagination. */
    Page<EstablishmentEntity> findActive(Integer companyCode, Pageable pageable);
    /** Flushes pending persistence changes. */
    void flush();
}
