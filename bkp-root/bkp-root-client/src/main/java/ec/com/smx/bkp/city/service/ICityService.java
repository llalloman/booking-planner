package ec.com.smx.bkp.city.service;

import ec.com.smx.bkp.common.service.CatalogContext;
import ec.com.smx.bkp.vo.city.CityCreateRequest;
import ec.com.smx.bkp.vo.city.CityResponse;
import ec.com.smx.bkp.vo.city.CityUpdateRequest;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

/** Application contract for UUID based city operations. */
public interface ICityService {
    /** Lists city records within the supplied context using pagination. */
    Page<CityResponse> list(CatalogContext context, Pageable pageable);
    /** Retrieves a city by identifier within the supplied context. */
    CityResponse get(CatalogContext context, UUID id);
    /** Creates a city from the supplied request. */
    CityResponse create(CatalogContext context, CityCreateRequest request);
    /** Updates the identified city from the supplied request. */
    CityResponse update(CatalogContext context, UUID id, CityUpdateRequest request);
    /** Deactivates the identified city at the supplied version. */
    void deactivate(CatalogContext context, UUID id, Integer version);
}
