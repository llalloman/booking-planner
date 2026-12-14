package ec.com.smx.bkp.user.service;

import ec.com.smx.bkp.common.service.CatalogContext;
import ec.com.smx.bkp.vo.user.UserCreateRequest;
import ec.com.smx.bkp.vo.user.UserResponse;
import ec.com.smx.bkp.vo.user.UserUpdateRequest;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

/** Application contract for UUID based user profile operations. */
public interface IUserService {
    /** Lists user records within the supplied context using pagination. */
    Page<UserResponse> list(CatalogContext context, Pageable pageable);
    /** Retrieves a user by identifier within the supplied context. */
    UserResponse get(CatalogContext context, UUID id);
    /** Creates a user from the supplied request. */
    UserResponse create(CatalogContext context, UserCreateRequest request);
    /** Updates the identified user from the supplied request. */
    UserResponse update(CatalogContext context, UUID id, UserUpdateRequest request);
    /** Deactivates the identified user at the supplied version. */
    void deactivate(CatalogContext context, UUID id, Integer version);
}
