package ec.com.smx.bkp.role.service;

import ec.com.smx.bkp.common.service.CatalogContext;
import ec.com.smx.bkp.vo.role.RoleCreateRequest;
import ec.com.smx.bkp.vo.role.RoleResponse;
import ec.com.smx.bkp.vo.role.RoleUpdateRequest;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

/** Application contract for UUID based role operations. */
public interface IRoleService {
    /** Lists role records within the supplied context using pagination. */
    Page<RoleResponse> list(CatalogContext context, Pageable pageable);
    /** Retrieves a role by identifier within the supplied context. */
    RoleResponse get(CatalogContext context, UUID id);
    /** Creates a role from the supplied request. */
    RoleResponse create(CatalogContext context, RoleCreateRequest request);
    /** Updates the identified role from the supplied request. */
    RoleResponse update(CatalogContext context, UUID id, RoleUpdateRequest request);
    /** Deactivates the identified role at the supplied version. */
    void deactivate(CatalogContext context, UUID id, Integer version);
}
