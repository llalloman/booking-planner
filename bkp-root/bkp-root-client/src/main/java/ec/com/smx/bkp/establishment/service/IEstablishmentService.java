package ec.com.smx.bkp.establishment.service;

import ec.com.smx.bkp.common.service.CatalogContext;
import ec.com.smx.bkp.vo.establishment.EstablishmentCreateRequest;
import ec.com.smx.bkp.vo.establishment.EstablishmentUpdateRequest;
import ec.com.smx.bkp.vo.establishment.EstablishmentResponse;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

/** Application contract for establishment. */
public interface IEstablishmentService {
    /** Lists establishment records within the supplied context using pagination. */
    Page<EstablishmentResponse> list(CatalogContext context, Pageable pageable);
    /** Retrieves a establishment by identifier within the supplied context. */
    EstablishmentResponse get(CatalogContext context, UUID id);
    /** Creates a establishment from the supplied request. */
    EstablishmentResponse create(CatalogContext context, EstablishmentCreateRequest request);
    /** Updates the identified establishment from the supplied request. */
    EstablishmentResponse update(CatalogContext context, UUID id, EstablishmentUpdateRequest request);
    /** Deactivates the identified establishment at the supplied version. */
    void deactivate(CatalogContext context, UUID id, Integer version);
}
