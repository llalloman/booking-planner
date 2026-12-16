package ec.com.smx.bkp.format.repository;

import ec.com.kruger.spring.orm.v3.repository.IQueryDslBaseRepository;
import ec.com.smx.bkp.format.entity.FormatEntity;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

/** UUID based persistence contract for formats. */
public interface IFormatRepository extends IQueryDslBaseRepository<FormatEntity> {
    /** Finds an active format by identifier and company code. */
    Optional<FormatEntity> findActiveById(UUID id, Integer companyCode);
    /** Lists active format records for the supplied company using pagination. */
    Page<FormatEntity> findActive(Integer companyCode, Pageable pageable);
    /** Flushes pending persistence changes. */
    void flush();
}
