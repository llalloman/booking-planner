package ec.com.smx.bkp.enterprise.service;

import ec.com.smx.bkp.common.service.CatalogContext;
import ec.com.smx.bkp.vo.enterprise.AuthorizedEnterpriseResponse;
import ec.com.smx.bkp.vo.role.Capability;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

/** Lists enterprises available for a capability in a catalog context. */
// This dependency-injection contract may evolve beyond one operation.
@SuppressWarnings("PMD.ImplicitFunctionalInterface")
public interface IAuthorizedEnterpriseService {
    /** Lists enterprises for the supplied context and capability using pagination. */
    Page<AuthorizedEnterpriseResponse> list(CatalogContext context, Capability capability, Pageable pageable);
}
