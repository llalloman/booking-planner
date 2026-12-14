package ec.com.smx.bkp.role.service;

import ec.com.smx.bkp.vo.role.Capability;
import java.util.UUID;
import ec.com.smx.bkp.vo.role.EnterpriseCapabilityPage;

/** Internal decision only. The subject must come from an already validated token. */
public interface ICapabilityAuthorizationService {
    /** Checks the subject capability for the supplied enterprise and subsidiary. */
    boolean isAllowed(String subject, Capability capability, UUID enterpriseId, UUID subsidiaryId);
    /** Lists the subject enterprise capabilities using pagination. */
    EnterpriseCapabilityPage listOwn(String subject, int page, int size);
}
