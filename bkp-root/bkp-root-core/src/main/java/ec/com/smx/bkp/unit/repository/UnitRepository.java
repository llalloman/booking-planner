package ec.com.smx.bkp.unit.repository;
import ec.com.smx.bkp.unit.entity.UnitEntity;
import jakarta.persistence.EntityManager;
import jakarta.persistence.TypedQuery;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Repository;

/** Implementation of unit repository. */
@Repository
public class UnitRepository implements IUnitRepository {
    private final EntityManager entityManager;
    /** Creates the unit repository with the supplied collaborators. */
    public UnitRepository(EntityManager entityManager) { this.entityManager = entityManager; }
    @Override public Page<UnitEntity> findActiveByEnterprise(UUID enterpriseId, String search, Pageable pageable) {
        if (pageable.isUnpaged() || pageable.getPageSize() > 100 || pageable.getSort().isSorted()
                || pageable.getOffset() > Integer.MAX_VALUE) {
            throw new IllegalArgumentException("Invalid pagination");
        }
        String term = search == null || search.isBlank() ? null : search.trim();
        String filter = " from UnitEntity u where u.status = true and u.enterprise.id = :enterpriseId"
                + (term == null ? "" : " and (lower(u.code) like lower(:search) escape '!' or lower(u.name) like lower(:search) escape '!')");
        TypedQuery<UnitEntity> query = entityManager.createQuery("select u" + filter + " order by u.id", UnitEntity.class)
                .setParameter("enterpriseId", enterpriseId);
        TypedQuery<Long> countQuery = entityManager.createQuery("select count(u)" + filter, Long.class)
                .setParameter("enterpriseId", enterpriseId);
        if (term != null) {
            String pattern = "%" + term.replace("!", "!!").replace("%", "!%").replace("_", "!_") + "%";
            query.setParameter("search", pattern);
            countQuery.setParameter("search", pattern);
        }
        List<UnitEntity> rows = query.setFirstResult((int) pageable.getOffset()).setMaxResults(pageable.getPageSize()).getResultList();
        long count = countQuery.getSingleResult();
        return new PageImpl<>(rows, pageable, count);
    }
    @Override public Optional<UnitEntity> findActive(UUID id) {
        return entityManager.createQuery("select u from UnitEntity u where u.id = :id and u.status = true", UnitEntity.class)
                .setParameter("id", id).setMaxResults(1).getResultList().stream().findFirst();
    }
    @Override public boolean codeExists(UUID enterpriseId, String code, UUID excludedId) {
        String exclusion = excludedId == null ? "" : " and u.id <> :excludedId";
        TypedQuery<UUID> query = entityManager.createQuery("select u.id from UnitEntity u where u.enterprise.id = :enterpriseId"
                + " and u.code = :code" + exclusion, UUID.class)
                .setParameter("enterpriseId", enterpriseId).setParameter("code", code).setMaxResults(1);
        if (excludedId != null) {
            query.setParameter("excludedId", excludedId);
        }
        return !query.getResultList().isEmpty();
    }
    @Override public void save(UnitEntity unit) { entityManager.persist(unit); }
    @Override public void flush() { entityManager.flush(); }
}
