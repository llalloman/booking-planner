package ec.com.smx.bkp.country.service;

import ec.com.smx.bkp.common.service.CatalogContext;
import ec.com.smx.bkp.vo.country.CountryCreateRequest;
import ec.com.smx.bkp.vo.country.CountryUpdateRequest;
import ec.com.smx.bkp.vo.country.CountryResponse;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

/** Application contract for country. */
public interface ICountryService {
    /** Lists country records within the supplied context using pagination. */
    Page<CountryResponse> list(CatalogContext context, Pageable pageable);
    /** Retrieves a country by identifier within the supplied context. */
    CountryResponse get(CatalogContext context, UUID id);
    /** Creates a country from the supplied request. */
    CountryResponse create(CatalogContext context, CountryCreateRequest request);
    /** Updates the identified country from the supplied request. */
    CountryResponse update(CatalogContext context, UUID id, CountryUpdateRequest request);
    /** Deactivates the identified country at the supplied version. */
    void deactivate(CatalogContext context, UUID id, Integer version);
}
