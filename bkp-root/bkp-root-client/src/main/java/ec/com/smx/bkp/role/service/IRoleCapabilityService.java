package ec.com.smx.bkp.role.service;

import ec.com.smx.bkp.common.service.CatalogContext;
import ec.com.smx.bkp.vo.role.RoleCapabilityCreateRequest;
import ec.com.smx.bkp.vo.role.RoleCapabilityResponse;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

/** Application operations for role capability assignments. */
public interface IRoleCapabilityService {
    /** Lists capability assignments for a role in the supplied context. */
    Page<RoleCapabilityResponse> list(CatalogContext context, UUID roleId, Pageable pageable);
    /** Creates a capability assignment for the specified role. */
    RoleCapabilityResponse create(CatalogContext context, UUID roleId, RoleCapabilityCreateRequest request);
    /** Deactivates the specified assignment at the supplied version. */
    void deactivate(CatalogContext context, UUID roleId, UUID id, Integer version);
}
