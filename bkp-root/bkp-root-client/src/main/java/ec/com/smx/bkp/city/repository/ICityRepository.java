package ec.com.smx.bkp.city.repository;

import ec.com.kruger.spring.orm.v3.repository.IQueryDslBaseRepository;
import ec.com.smx.bkp.city.entity.CityEntity;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

/** UUID based persistence contract for cities. */
public interface ICityRepository extends IQueryDslBaseRepository<CityEntity> {
    /** Finds an active city by identifier and company code. */
    Optional<CityEntity> findActiveById(UUID id, Integer companyCode);
    /** Lists active city records for the supplied company using pagination. */
    Page<CityEntity> findActive(Integer companyCode, Pageable pageable);
    /** Flushes pending persistence changes. */
    void flush();
}
