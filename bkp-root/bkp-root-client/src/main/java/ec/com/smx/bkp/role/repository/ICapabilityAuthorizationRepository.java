package ec.com.smx.bkp.role.repository;

import ec.com.smx.bkp.vo.role.Capability;
import java.util.UUID;
import ec.com.smx.bkp.vo.role.EnterpriseCapabilityPage;

/** Resolves a capability and its enterprise through the same active role. */
public interface ICapabilityAuthorizationRepository {
    /** Checks the subject capability for the specified enterprise. */
    boolean hasEnterpriseCapability(String subject, Capability capability, UUID enterpriseId);
    /** Checks the subject capability for the specified enterprise and subsidiary. */
    boolean hasSubsidiaryCapability(String subject, Capability capability, UUID enterpriseId, UUID subsidiaryId);
    /** Lists the subject enterprise capabilities using pagination. */
    EnterpriseCapabilityPage findOwnEnterpriseCapabilities(String subject, int page, int size);
}
