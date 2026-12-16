package ec.com.smx.bkp.campaign.service;

import ec.com.smx.bkp.common.service.CatalogContext;
import ec.com.smx.bkp.vo.campaign.CampaignParticipantCreateRequest;
import ec.com.smx.bkp.vo.campaign.CampaignParticipantResponse;
import ec.com.smx.bkp.vo.campaign.CampaignParticipantUpdateRequest;
import ec.com.smx.bkp.vo.campaign.EligibleCampaignUserResponse;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

/** Application operations for campaign participants in an authorized context. */
public interface ICampaignParticipantService {
    /** Lists users eligible for the campaign using the supplied search and pagination. */
    Page<EligibleCampaignUserResponse> eligible(CatalogContext context, UUID campaignId, String search, Pageable pageable);
    /** Lists campaign participants using pagination. */
    Page<CampaignParticipantResponse> list(CatalogContext context, UUID campaignId, Pageable pageable);
    /** Retrieves a participant by campaign and participant identifiers. */
    CampaignParticipantResponse get(CatalogContext context, UUID campaignId, UUID id);
    /** Creates a participant for the specified campaign. */
    CampaignParticipantResponse create(CatalogContext context, UUID campaignId, CampaignParticipantCreateRequest request);
    /** Updates the specified campaign participant. */
    CampaignParticipantResponse update(CatalogContext context, UUID campaignId, UUID id, CampaignParticipantUpdateRequest request);
    /** Deactivates the specified participant at the supplied version. */
    void deactivate(CatalogContext context, UUID campaignId, UUID id, Integer version);
}
