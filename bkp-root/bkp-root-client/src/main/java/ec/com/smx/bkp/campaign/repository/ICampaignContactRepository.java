package ec.com.smx.bkp.campaign.repository;

import ec.com.smx.bkp.campaign.entity.CampaignContactEntity;
import ec.com.smx.bkp.campaign.entity.CampaignEntity;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

/** Persistence operations for contacts associated with a campaign. */
public interface ICampaignContactRepository {
    /** Finds active contacts of a campaign using pagination. */
    Page<CampaignContactEntity> findActive(CampaignEntity campaign, Pageable pageable);
    /** Finds an active contact by campaign and identifier. */
    Optional<CampaignContactEntity> findActiveById(CampaignEntity campaign, UUID id);
    /** Indicates whether the campaign has active contacts. */
    boolean hasActive(CampaignEntity campaign);
    /** Persists the supplied contact. */
    void save(CampaignContactEntity contact);
    /** Flushes pending persistence changes. */
    void flush();
}
