package ec.com.smx.bkp.enterprise.repository;

import ec.com.smx.bkp.vo.enterprise.AuthorizedEnterpriseResponse;
import ec.com.smx.bkp.vo.role.Capability;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

/** Finds enterprises associated with a subject and capability. */
// This dependency-injection contract may evolve beyond one operation.
@SuppressWarnings("PMD.ImplicitFunctionalInterface")
public interface IAuthorizedEnterpriseRepository {
    /** Lists enterprises for the supplied subject and capability using pagination. */
    Page<AuthorizedEnterpriseResponse> findForCapability(String subject, Capability capability, Pageable pageable);
}
