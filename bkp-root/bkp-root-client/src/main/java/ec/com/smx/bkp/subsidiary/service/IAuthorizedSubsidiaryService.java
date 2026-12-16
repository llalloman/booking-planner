package ec.com.smx.bkp.subsidiary.service;

import ec.com.smx.bkp.common.service.CatalogContext;
import ec.com.smx.bkp.vo.role.Capability;
import ec.com.smx.bkp.vo.subsidiary.AuthorizedSubsidiaryResponse;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

/** Lists subsidiaries available for a capability in a catalog context. */
// This dependency-injection contract may evolve beyond one operation.
@SuppressWarnings("PMD.ImplicitFunctionalInterface")
public interface IAuthorizedSubsidiaryService {
    /** Lists subsidiaries for the context, enterprise and capability using pagination. */
    Page<AuthorizedSubsidiaryResponse> list(CatalogContext context, UUID enterpriseId,
            Capability capability, Pageable pageable);
}
