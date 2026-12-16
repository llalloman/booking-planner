package ec.com.smx.bkp.enterprise.service;

import ec.com.smx.bkp.common.service.CatalogContext;
import ec.com.smx.bkp.vo.enterprise.EnterpriseCreateRequest;
import ec.com.smx.bkp.vo.enterprise.EnterpriseResponse;
import ec.com.smx.bkp.vo.enterprise.EnterpriseUpdateRequest;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

/** Application contract for UUID based enterprise operations. */
public interface IEnterpriseService {
    /** Lists enterprise records within the supplied context using pagination. */
    Page<EnterpriseResponse> list(CatalogContext context, Pageable pageable);
    /** Retrieves a enterprise by identifier within the supplied context. */
    EnterpriseResponse get(CatalogContext context, UUID id);
    /** Creates a enterprise from the supplied request. */
    EnterpriseResponse create(CatalogContext context, EnterpriseCreateRequest request);
    /** Updates the identified enterprise from the supplied request. */
    EnterpriseResponse update(CatalogContext context, UUID id, EnterpriseUpdateRequest request);
    /** Deactivates the identified enterprise at the supplied version. */
    void deactivate(CatalogContext context, UUID id, Integer version);
}
