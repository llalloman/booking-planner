package ec.com.smx.bkp.campaign.service;

import ec.com.smx.bkp.common.service.CatalogContext;
import ec.com.smx.bkp.vo.campaign.CampaignContactCreateRequest;
import ec.com.smx.bkp.vo.campaign.CampaignContactUpdateRequest;
import ec.com.smx.bkp.vo.campaign.CampaignContactResponse;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

/** Application operations for campaign contacts in an authorized context. */
public interface ICampaignContactService {
    /** Lists contacts for the campaign using pagination. */
    Page<CampaignContactResponse> list(CatalogContext context, UUID campaignId, Pageable pageable);
    /** Retrieves a contact by campaign and contact identifiers. */
    CampaignContactResponse get(CatalogContext context, UUID campaignId, UUID contactId);
    /** Creates a contact for the specified campaign. */
    CampaignContactResponse create(CatalogContext context, UUID campaignId, CampaignContactCreateRequest request);
    /** Updates the specified campaign contact. */
    CampaignContactResponse update(CatalogContext context, UUID campaignId, UUID contactId, CampaignContactUpdateRequest request);
    /** Deactivates the specified contact at the supplied version. */
    void deactivate(CatalogContext context, UUID campaignId, UUID contactId, Integer version);
}
