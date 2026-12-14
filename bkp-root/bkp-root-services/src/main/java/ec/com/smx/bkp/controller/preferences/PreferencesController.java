package ec.com.smx.bkp.controller.preferences;

import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Self-service endpoint: never accepts a user or company identifier from the caller. */
@RestController
@RequestMapping("/api/v1/me/preferences")
public class PreferencesController {
    private final PreferencesIdentity identity;
    private final PreferencesService service;

    /** Creates the controller with its required collaborators. */
    public PreferencesController(PreferencesIdentity identity, PreferencesService service) {
        this.identity = identity;
        this.service = service;
    }

    /** Retrieves preferences data. */
    @GetMapping
    public PreferencesResponse get() { return service.get(identity.current()); }

    /** Saves preferences data. */
    @PutMapping
    public PreferencesResponse save(@Valid @RequestBody PreferencesRequest request) {
        return service.save(identity.current(), request);
    }
}
