package ec.com.smx.bkp.campaign.service;

import ec.com.smx.bkp.campaign.entity.CampaignEntity;
import ec.com.smx.bkp.campaign.repository.ICampaignRepository;
import ec.com.smx.bkp.common.service.CatalogContext;
import ec.com.smx.bkp.common.service.AuthorizationTransactionLock;
import ec.com.smx.bkp.role.service.ICapabilityAuthorizationService;
import ec.com.smx.bkp.vo.role.Capability;
import java.util.UUID;
import java.util.Optional;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

/** Checks capabilities against the enterprise and optional subsidiary of a campaign. */
@Component
public class CampaignAccessPolicy {
    private final ICapabilityAuthorizationService authorization;
    private final AuthorizationTransactionLock transactionLock;
    /** Creates the campaign access policy with the supplied collaborators. */
    public CampaignAccessPolicy(ICapabilityAuthorizationService authorization, AuthorizationTransactionLock transactionLock) {
        this.authorization = authorization;
        this.transactionLock = transactionLock;
    }

    /** Coordinates authorization with a campaign write transaction. */
    public void lockForWrite() { transactionLock.lockForCampaignWrite(); }

    /** Requires the creation capability for the requested scope. */
    public void requireCreate(CatalogContext context, UUID enterpriseId, UUID subsidiaryId) {
        if (!authorization.isAllowed(context.userId(), Capability.CAMPAIGN_CREATE, enterpriseId, subsidiaryId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Campaign creation is not authorized");
        }
    }

    /** Requires a capability for the campaign scope. */
    public void require(CatalogContext context, CampaignEntity campaign, Capability capability) {
        if (campaign.getEnterprise() == null || !authorization.isAllowed(context.userId(), capability,
                campaign.getEnterprise().getId(), campaign.getSubsidiary() == null ? null : campaign.getSubsidiary().getId())) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Campaign not found");
        }
    }

    /** Finds a campaign visible to the subject and checks the requested capability. */
    public CampaignEntity findAccessible(ICampaignRepository campaigns, CatalogContext context, UUID id,
            Capability capability) {
        Optional<CampaignEntity> result = capability == Capability.CAMPAIGN_READ
                ? campaigns.findActiveVisibleById(id, context.userId())
                : campaigns.findActiveByIdAndOwner(id, context.userId());
        CampaignEntity campaign = result
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Campaign not found"));
        require(context, campaign, capability);
        return campaign;
    }
}
