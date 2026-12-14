package ec.com.smx.bkp.common.service;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

/** Application operations for a company-scoped catalog. */
public interface ICatalogService<C, U, R> {
    /** Lists catalog records within the supplied context using pagination. */
    Page<R> list(CatalogContext context, Pageable pageable);
    /** Retrieves a catalog record by identifier within the supplied context. */
    R get(CatalogContext context, Integer id);
    /** Creates a catalog record from the supplied request. */
    R create(CatalogContext context, C request);
    /** Updates the identified catalog record from the supplied request. */
    R update(CatalogContext context, Integer id, U request);
    /** Deactivates the identified catalog record at the supplied version. */
    void deactivate(CatalogContext context, Integer id, Integer version);
}
