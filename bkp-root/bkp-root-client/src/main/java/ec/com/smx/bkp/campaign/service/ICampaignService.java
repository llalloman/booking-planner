package ec.com.smx.bkp.campaign.service;

import ec.com.smx.bkp.common.service.CatalogContext;
import ec.com.smx.bkp.vo.campaign.CampaignCreateRequest;
import ec.com.smx.bkp.vo.campaign.CampaignResponse;
import ec.com.smx.bkp.vo.campaign.CampaignUpdateRequest;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

/** Application operations for campaigns within an authorized catalog context. */
public interface ICampaignService {
    /** Lists campaigns using the supplied context, filters and pagination. */
    Page<CampaignResponse> list(CatalogContext context, String search, UUID enterpriseId, UUID subsidiaryId, Pageable pageable);
    /** Retrieves a campaign by identifier in the supplied context. */
    CampaignResponse get(CatalogContext context, UUID id);
    /** Creates a campaign from the supplied request and context. */
    CampaignResponse create(CatalogContext context, CampaignCreateRequest request);
    /** Updates the identified campaign using the supplied request. */
    CampaignResponse update(CatalogContext context, UUID id, CampaignUpdateRequest request);
    /** Deactivates the identified campaign at the supplied version. */
    void deactivate(CatalogContext context, UUID id, Integer version);
}
