package ec.com.smx.bkp.unit.repository;
import ec.com.smx.bkp.unit.entity.UnitEntity;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
/** Persistence operations for units. */
public interface IUnitRepository {
    /** Finds active units by enterprise and search criteria using pagination. */
    Page<UnitEntity> findActiveByEnterprise(UUID enterpriseId, String search, Pageable pageable);
    /** Finds an active unit by identifier. */
    Optional<UnitEntity> findActive(UUID id);
    /** Checks whether a code is already used in the enterprise, excluding the supplied unit. */
    boolean codeExists(UUID enterpriseId, String code, UUID excludedId);
    /** Persists the supplied unit. */
    void save(UnitEntity unit);
    /** Flushes pending persistence changes. */
    void flush();
}
