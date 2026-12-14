package ec.com.smx.bkp.controller.preferences;

import java.util.List;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

/** Own preferences with optimistic concurrency and tenant isolation. */
@Service
public class PreferencesService {
    private static final int EXPECTED_UPDATED_ROWS = 1;
    private final JdbcTemplate jdbc;

    /** Creates the service with its JDBC collaborator. */
    public PreferencesService(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    /** Retrieves the current user preferences or their defaults. */
    @Transactional(readOnly = true)
    public PreferencesResponse get(PreferencesIdentity.Identity identity) {
        List<PreferencesResponse> rows = jdbc.query(
                "select commercial_notifications, daily_summary, inventory_alerts, version "
                        + "from bkp_user_preferences where company_code = ? and user_id = ?",
                (row, number) -> new PreferencesResponse(row.getBoolean(1), row.getBoolean(2),
                        row.getBoolean(3), row.getInt(4)),
                identity.companyCode(), identity.userId());
        return rows.isEmpty() ? new PreferencesResponse(false, false, false, null) : rows.get(0);
    }

    /** Saves preferences using the supplied version for concurrency checks. */
    @Transactional
    public PreferencesResponse save(PreferencesIdentity.Identity identity, PreferencesRequest request) {
        if (request.version() == null) {
            try {
                jdbc.update("insert into bkp_user_preferences "
                                + "(company_code, user_id, commercial_notifications, daily_summary, inventory_alerts, version) "
                                + "values (?, ?, ?, ?, ?, 0)",
                        identity.companyCode(), identity.userId(), request.commercialNotifications(),
                        request.dailySummary(), request.inventoryAlerts());
            } catch (DuplicateKeyException ex) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Preferences changed; reload and retry", ex);
            }
            return new PreferencesResponse(request.commercialNotifications(), request.dailySummary(), request.inventoryAlerts(), 0);
        }
        if (request.version() == Integer.MAX_VALUE) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Preferences version exhausted; contact support");
        }
        int updated = jdbc.update("update bkp_user_preferences set commercial_notifications = ?, daily_summary = ?, "
                        + "inventory_alerts = ?, version = version + 1 where company_code = ? and user_id = ? and version = ?",
                request.commercialNotifications(), request.dailySummary(), request.inventoryAlerts(),
                identity.companyCode(), identity.userId(), request.version());
        if (updated != EXPECTED_UPDATED_ROWS) { throw conflict(); }
        return new PreferencesResponse(request.commercialNotifications(), request.dailySummary(),
                request.inventoryAlerts(), request.version() + 1);
    }

    private ResponseStatusException conflict() {
        return new ResponseStatusException(HttpStatus.CONFLICT, "Preferences changed; reload and retry");
    }
}
