package ec.com.smx.bkp.user.repository;

import ec.com.kruger.spring.orm.v3.repository.IQueryDslBaseRepository;
import ec.com.smx.bkp.user.entity.UserEntity;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

/** UUID based persistence contract for user profiles. */
public interface IUserRepository extends IQueryDslBaseRepository<UserEntity> {
    /** Finds an active user by identifier and company code. */
    Optional<UserEntity> findActiveById(UUID id, Integer companyCode);
    /** Lists active user records for the supplied company using pagination. */
    Page<UserEntity> findActive(Integer companyCode, Pageable pageable);
    /** Flushes pending persistence changes. */
    void flush();
}
