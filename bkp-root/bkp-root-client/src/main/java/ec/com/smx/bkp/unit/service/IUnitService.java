package ec.com.smx.bkp.unit.service;
import ec.com.smx.bkp.common.service.CatalogContext;
import ec.com.smx.bkp.vo.unit.UnitCreateRequest;
import ec.com.smx.bkp.vo.unit.UnitResponse;
import ec.com.smx.bkp.vo.unit.UnitUpdateRequest;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
/** Operations for units within a catalog context. */
public interface IUnitService {
    /** Lists units by enterprise and search criteria using pagination. */
    Page<UnitResponse> list(CatalogContext context, UUID enterpriseId, String search, Pageable pageable);
    /** Retrieves a unit by identifier within the supplied context. */
    UnitResponse get(CatalogContext context, UUID id);
    /** Creates a unit from the supplied request. */
    UnitResponse create(CatalogContext context, UnitCreateRequest request);
    /** Updates the identified unit using the supplied request. */
    UnitResponse update(CatalogContext context, UUID id, UnitUpdateRequest request);
    /** Deactivates the identified unit at the supplied version. */
    void deactivate(CatalogContext context, UUID id, Integer version);
}
