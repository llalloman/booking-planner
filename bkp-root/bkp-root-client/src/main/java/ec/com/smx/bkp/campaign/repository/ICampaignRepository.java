package ec.com.smx.bkp.campaign.repository;

import ec.com.kruger.spring.orm.v3.repository.IQueryDslBaseRepository;
import ec.com.smx.bkp.campaign.entity.CampaignEntity;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

/** Persistence operations for campaigns. */
public interface ICampaignRepository extends IQueryDslBaseRepository<CampaignEntity> {
    /** Finds an active campaign by identifier and owner. */
    Optional<CampaignEntity> findActiveByIdAndOwner(UUID id, String owner);
    /** Finds an active campaign visible to the supplied subject. */
    Optional<CampaignEntity> findActiveVisibleById(UUID id, String subject);
    /** Finds active campaigns visible to the subject with filters and pagination. */
    Page<CampaignEntity> findActiveVisible(String subject, String search, UUID enterpriseId, UUID subsidiaryId, Pageable pageable);
    /** Flushes pending persistence changes. */
    void flush();
}
