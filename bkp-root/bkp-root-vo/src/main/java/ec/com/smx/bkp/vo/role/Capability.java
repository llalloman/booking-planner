package ec.com.smx.bkp.vo.role;

/** Identifiers for proposed campaign capabilities; no role receives them by default. */
public enum Capability {
    CAMPAIGN_READ,
    CAMPAIGN_CREATE,
    CAMPAIGN_UPDATE,
    CAMPAIGN_DEACTIVATE,
    UNIT_READ,
    UNIT_CREATE,
    UNIT_UPDATE,
    UNIT_DEACTIVATE;

    /** These capabilities apply to the enterprise-wide unit catalog. */
    public boolean isEnterpriseOnly() {
        return switch (this) {
            case UNIT_READ, UNIT_CREATE, UNIT_UPDATE, UNIT_DEACTIVATE -> true;
            default -> false;
        };
    }
}
