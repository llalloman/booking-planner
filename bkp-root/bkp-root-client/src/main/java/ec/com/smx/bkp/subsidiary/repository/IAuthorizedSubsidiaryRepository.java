package ec.com.smx.bkp.subsidiary.repository;

import ec.com.smx.bkp.vo.role.Capability;
import ec.com.smx.bkp.vo.subsidiary.AuthorizedSubsidiaryResponse;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

/** Finds subsidiaries associated with a subject and capability. */
// This dependency-injection contract may evolve beyond one operation.
@SuppressWarnings("PMD.ImplicitFunctionalInterface")
public interface IAuthorizedSubsidiaryRepository {
    /** Lists subsidiaries for the subject, enterprise and capability using pagination. */
    Page<AuthorizedSubsidiaryResponse> findForCapability(String subject, UUID enterpriseId,
            Capability capability, Pageable pageable);
}
