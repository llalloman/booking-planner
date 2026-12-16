package ec.com.smx.bkp.region.service;

import ec.com.smx.bkp.common.service.CatalogContext;
import ec.com.smx.bkp.vo.region.RegionCreateRequest;
import ec.com.smx.bkp.vo.region.RegionResponse;
import ec.com.smx.bkp.vo.region.RegionUpdateRequest;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

/** Application contract for UUID based region operations. */
public interface IRegionService {
    /** Lists region records within the supplied context using pagination. */
    Page<RegionResponse> list(CatalogContext context, Pageable pageable);
    /** Retrieves a region by identifier within the supplied context. */
    RegionResponse get(CatalogContext context, UUID id);
    /** Creates a region from the supplied request. */
    RegionResponse create(CatalogContext context, RegionCreateRequest request);
    /** Updates the identified region from the supplied request. */
    RegionResponse update(CatalogContext context, UUID id, RegionUpdateRequest request);
    /** Deactivates the identified region at the supplied version. */
    void deactivate(CatalogContext context, UUID id, Integer version);
}
