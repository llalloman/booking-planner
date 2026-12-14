package ec.com.smx.bkp.format.service;

import ec.com.smx.bkp.common.service.CatalogContext;
import ec.com.smx.bkp.vo.format.FormatCreateRequest;
import ec.com.smx.bkp.vo.format.FormatResponse;
import ec.com.smx.bkp.vo.format.FormatUpdateRequest;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

/** Application contract for UUID based format operations. */
public interface IFormatService {
    /** Lists format records within the supplied context using pagination. */
    Page<FormatResponse> list(CatalogContext context, Pageable pageable);
    /** Retrieves a format by identifier within the supplied context. */
    FormatResponse get(CatalogContext context, UUID id);
    /** Creates a format from the supplied request. */
    FormatResponse create(CatalogContext context, FormatCreateRequest request);
    /** Updates the identified format from the supplied request. */
    FormatResponse update(CatalogContext context, UUID id, FormatUpdateRequest request);
    /** Deactivates the identified format at the supplied version. */
    void deactivate(CatalogContext context, UUID id, Integer version);
}
