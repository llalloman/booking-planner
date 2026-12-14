package ec.com.smx.bkp.region.repository;

import ec.com.kruger.spring.orm.v3.repository.IQueryDslBaseRepository;
import ec.com.smx.bkp.region.entity.RegionEntity;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

/** UUID based persistence contract for region. */
public interface IRegionRepository extends IQueryDslBaseRepository<RegionEntity> {
    /** Finds an active region by identifier and company code. */
    Optional<RegionEntity> findActiveById(UUID id, Integer companyCode);
    /** Lists active region records for the supplied company using pagination. */
    Page<RegionEntity> findActive(Integer companyCode, Pageable pageable);
    /** Flushes pending persistence changes. */
    void flush();
}
