package ec.com.smx.bkp.campaign.repository;

import ec.com.smx.bkp.campaign.entity.CampaignEntity;
import ec.com.smx.bkp.campaign.entity.CampaignParticipantEntity;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

/** Persistence operations for participants associated with a campaign. */
public interface ICampaignParticipantRepository {
    /** Finds active participants of a campaign using pagination. */
    Page<CampaignParticipantEntity> findActive(CampaignEntity campaign, Pageable pageable);
    /** Finds an active participant by campaign and identifier. */
    Optional<CampaignParticipantEntity> findActiveById(CampaignEntity campaign, UUID id);
    /** Indicates whether the campaign has active participants. */
    boolean hasActive(CampaignEntity campaign);
    /** Indicates whether a user is an active participant in the campaign. */
    boolean hasActiveUser(CampaignEntity campaign, UUID userId);
    /** Persists the supplied participant. */
    void save(CampaignParticipantEntity participant);
    /** Flushes pending persistence changes. */
    void flush();
}
