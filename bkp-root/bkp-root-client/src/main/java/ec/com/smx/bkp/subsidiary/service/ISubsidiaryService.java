package ec.com.smx.bkp.subsidiary.service;

import ec.com.smx.bkp.common.service.CatalogContext;
import ec.com.smx.bkp.vo.subsidiary.SubsidiaryCreateRequest;
import ec.com.smx.bkp.vo.subsidiary.SubsidiaryUpdateRequest;
import ec.com.smx.bkp.vo.subsidiary.SubsidiaryResponse;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

/** Application operations for subsidiaries within a catalog context. */
public interface ISubsidiaryService {
    /** Lists subsidiaries by enterprise within the supplied context using pagination. */
    Page<SubsidiaryResponse> list(CatalogContext context, UUID enterpriseId, Pageable pageable);
    /** Retrieves a subsidiary by identifier within the supplied context. */
    SubsidiaryResponse get(CatalogContext context, UUID id);
    /** Creates a subsidiary from the supplied request. */
    SubsidiaryResponse create(CatalogContext context, SubsidiaryCreateRequest request);
    /** Updates the identified subsidiary from the supplied request. */
    SubsidiaryResponse update(CatalogContext context, UUID id, SubsidiaryUpdateRequest request);
    /** Deactivates the identified subsidiary at the supplied version. */
    void deactivate(CatalogContext context, UUID id, Integer version);
}
