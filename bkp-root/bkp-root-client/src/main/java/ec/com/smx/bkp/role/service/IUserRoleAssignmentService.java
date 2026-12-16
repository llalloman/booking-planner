package ec.com.smx.bkp.role.service;

import ec.com.smx.bkp.common.service.CatalogContext;
import ec.com.smx.bkp.vo.role.UserRoleAssignmentCreateRequest;
import ec.com.smx.bkp.vo.role.UserRoleAssignmentResponse;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

/** Application operations for user role assignments. */
public interface IUserRoleAssignmentService {
    /** Lists role assignments for a user in the supplied context. */
    Page<UserRoleAssignmentResponse> list(CatalogContext context, UUID userId, Pageable pageable);
    /** Creates a role assignment for the specified user. */
    UserRoleAssignmentResponse create(CatalogContext context, UUID userId, UserRoleAssignmentCreateRequest request);
    /** Deactivates the specified assignment at the supplied version. */
    void deactivate(CatalogContext context, UUID userId, UUID id, Integer version);
}
