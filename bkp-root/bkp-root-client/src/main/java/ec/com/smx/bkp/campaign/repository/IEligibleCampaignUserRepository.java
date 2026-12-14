package ec.com.smx.bkp.campaign.repository;

import ec.com.smx.bkp.vo.campaign.EligibleCampaignUserResponse;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

/** Finds users eligible for campaign participation. */
// This dependency-injection contract may evolve beyond one operation.
@SuppressWarnings("PMD.ImplicitFunctionalInterface")
public interface IEligibleCampaignUserRepository {
    /** Lists eligible users by enterprise, subsidiary and search criteria. */
    Page<EligibleCampaignUserResponse> findEligible(UUID enterpriseId, UUID subsidiaryId, String search, Pageable pageable);
}
