package ec.com.smx.bkp.unit.service;

import ec.com.smx.bkp.common.service.AuthorizationTransactionLock;
import ec.com.smx.bkp.common.service.CatalogContext;
import ec.com.smx.bkp.common.service.CatalogDependencyGuard;
import ec.com.smx.bkp.common.service.CorporateAudit;
import ec.com.smx.bkp.enterprise.repository.IEnterpriseRepository;
import ec.com.smx.bkp.enterprise.entity.EnterpriseEntity;
import ec.com.smx.bkp.role.service.ICapabilityAuthorizationService;
import ec.com.smx.bkp.unit.entity.UnitEntity;
import ec.com.smx.bkp.unit.repository.IUnitRepository;
import ec.com.smx.bkp.vo.role.Capability;
import ec.com.smx.bkp.vo.unit.UnitCreateRequest;
import ec.com.smx.bkp.vo.unit.UnitResponse;
import ec.com.smx.bkp.vo.unit.UnitUpdateRequest;
import java.time.Instant;
import java.util.Objects;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

/** Manages units using scoped authorization and audited persistence. */
@Service
@Transactional(readOnly = true)
public class UnitService implements IUnitService {
    private final IUnitRepository units;
    private final IEnterpriseRepository enterprises;
    private final ICapabilityAuthorizationService authorization;
    private final AuthorizationTransactionLock authorizationLock;
    private final CatalogDependencyGuard guard;
    /** Creates the service with persistence, authorization and locking collaborators. */
    public UnitService(IUnitRepository units, IEnterpriseRepository enterprises, ICapabilityAuthorizationService authorization,
            AuthorizationTransactionLock authorizationLock, CatalogDependencyGuard guard) {
        this.units = units; this.enterprises = enterprises; this.authorization = authorization;
        this.authorizationLock = authorizationLock; this.guard = guard;
    }
    @Override public Page<UnitResponse> list(CatalogContext context, UUID enterpriseId, String search, Pageable pageable) {
        if (search != null && search.length() > 100) {
            throw new IllegalArgumentException("Invalid search");
        }
        require(context, enterpriseId, Capability.UNIT_READ);
        return units.findActiveByEnterprise(enterpriseId, search, pageable).map(this::response);
    }
    @Override public UnitResponse get(CatalogContext context, UUID id) {
        return response(find(context, id, Capability.UNIT_READ));
    }
    @Override @Transactional public UnitResponse create(CatalogContext context, UnitCreateRequest request) {
        authorizationLock.lockForUnitWrite();
        require(context, request.enterpriseId(), Capability.UNIT_CREATE);
        EnterpriseEntity enterprise = enterprises.findGlobalActiveById(request.enterpriseId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Enterprise not found"));
        guard.lockActiveReferences(enterprise);
        requireAvailableCode(enterprise.getId(), request.code(), null);
        UnitEntity unit = new UnitEntity();
        unit.setEnterprise(enterprise);
        apply(unit, request.code(), request.name(), request.indivisible());
        CorporateAudit.created(unit, context, Instant.now());
        units.save(unit); units.flush();
        return response(unit);
    }
    @Override @Transactional public UnitResponse update(CatalogContext context, UUID id, UnitUpdateRequest request) {
        authorizationLock.lockForUnitWrite();
        UnitEntity unit = find(context, id, Capability.UNIT_UPDATE);
        guard.lockActiveReferences(unit.getEnterprise());
        guard.lockParent(unit);
        checkVersion(unit, request.version());
        if (!Objects.equals(unit.getIndivisible(), request.indivisible())) {
            guard.assertNoActiveDependents(unit);
        }
        requireAvailableCode(unit.getEnterprise().getId(), request.code(), unit.getId());
        apply(unit, request.code(), request.name(), request.indivisible());
        CorporateAudit.modified(unit, context, Instant.now());
        units.flush();
        return response(unit);
    }
    @Override @Transactional public void deactivate(CatalogContext context, UUID id, Integer version) {
        authorizationLock.lockForUnitWrite();
        UnitEntity unit = find(context, id, Capability.UNIT_DEACTIVATE);
        guard.lockParent(unit);
        checkVersion(unit, version);
        guard.assertNoActiveDependents(unit);
        unit.setStatus(false);
        CorporateAudit.modified(unit, context, Instant.now());
        units.flush();
    }
    private UnitEntity find(CatalogContext context, UUID id, Capability capability) {
        UnitEntity unit = units.findActive(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Unit not found"));
        require(context, unit.getEnterprise().getId(), capability);
        return unit;
    }
    private void require(CatalogContext context, UUID enterpriseId, Capability capability) {
        if (!authorization.isAllowed(context.userId(), capability, enterpriseId, null)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Unit or enterprise not found");
        }
    }
    private void checkVersion(UnitEntity unit, Integer version) {
        if (version == null || !Objects.equals(unit.getVersion(), version)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Unit was modified; reload and retry");
        }
    }
    private void requireAvailableCode(UUID enterpriseId, String code, UUID excludedId) {
        if (units.codeExists(enterpriseId, code.trim(), excludedId)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Unit code is already in use");
        }
    }
    private void apply(UnitEntity unit, String code, String name, Boolean indivisible) {
        unit.setCode(code.trim()); unit.setName(name.trim()); unit.setIndivisible(indivisible);
    }
    private UnitResponse response(UnitEntity unit) {
        return new UnitResponse(unit.getId(), unit.getEnterprise().getId(), unit.getVersion(), unit.getCode(),
                unit.getName(), unit.getIndivisible(), CorporateAudit.response(unit));
    }
}
