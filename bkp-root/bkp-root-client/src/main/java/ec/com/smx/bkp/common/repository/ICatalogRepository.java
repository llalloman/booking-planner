package ec.com.smx.bkp.common.repository;

import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

/** Access to active catalog records within a company. */
public interface ICatalogRepository<T> {
    /** Finds an active catalog record by identifier and company. */
    Optional<T> findActiveById(Integer id, Integer companyCode);
    /** Lists active catalog records for a company using pagination. */
    Page<T> findActive(Integer companyCode, Pageable pageable);
    /** Persists the supplied catalog record. */
    T save(T entity);
}
