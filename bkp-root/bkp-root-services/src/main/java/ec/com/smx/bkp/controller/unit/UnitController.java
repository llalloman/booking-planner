package ec.com.smx.bkp.controller.unit;

import ec.com.smx.bkp.controller.catalogcommon.CatalogAccess;
import ec.com.smx.bkp.unit.service.IUnitService;
import ec.com.smx.bkp.vo.unit.*;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import java.util.UUID;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Profile;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PagedModel;
import org.springframework.http.HttpStatus;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

/** Handles unit HTTP requests. */
@Validated @RestController @Profile("CONSOLA")
@ConditionalOnProperty(name = "bkp.catalog.local-keycloak-enabled", havingValue = "true")
@RequestMapping("/api/v1/units")
public class UnitController {
    private final IUnitService service;
    private final CatalogAccess access;
    /** Creates the controller with its required collaborators. */
    public UnitController(IUnitService service, CatalogAccess access) { this.service = service; this.access = access; }
    /** Lists unit data. */
    @GetMapping public PagedModel<UnitResponse> list(@RequestParam UUID enterpriseId,
            @RequestParam(required = false) @Size(max = 100) String search, Pageable page, HttpServletRequest request) {
        return new PagedModel<>(service.list(access.globalContext(request, false), enterpriseId, search, page));
    }
    /** Retrieves unit data. */
    @GetMapping("/{id}") public UnitResponse get(@PathVariable UUID id, HttpServletRequest request) {
        return service.get(access.globalContext(request, false), id);
    }
    /** Creates unit data. */
    @PostMapping @ResponseStatus(HttpStatus.CREATED)
    public UnitResponse create(@Valid @RequestBody UnitCreateRequest body, HttpServletRequest request) {
        return service.create(access.globalContext(request, false), body);
    }
    /** Updates unit data. */
    @PutMapping("/{id}") public UnitResponse update(@PathVariable UUID id, @Valid @RequestBody UnitUpdateRequest body,
            HttpServletRequest request) { return service.update(access.globalContext(request, false), id, body); }
    /** Deactivates unit data. */
    @DeleteMapping("/{id}") @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deactivate(@PathVariable UUID id, @RequestParam @PositiveOrZero Integer version, HttpServletRequest request) {
        service.deactivate(access.globalContext(request, false), id, version);
    }
}
