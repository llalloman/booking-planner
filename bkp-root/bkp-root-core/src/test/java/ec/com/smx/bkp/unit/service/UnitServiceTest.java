package ec.com.smx.bkp.unit.service;

import ec.com.smx.bkp.common.service.AuthorizationTransactionLock;
import ec.com.smx.bkp.common.service.CatalogContext;
import ec.com.smx.bkp.common.service.CatalogDependencyGuard;
import ec.com.smx.bkp.enterprise.repository.IEnterpriseRepository;
import ec.com.smx.bkp.role.service.ICapabilityAuthorizationService;
import ec.com.smx.bkp.unit.repository.IUnitRepository;
import ec.com.smx.bkp.unit.entity.UnitEntity;
import ec.com.smx.bkp.enterprise.entity.EnterpriseEntity;
import ec.com.smx.bkp.vo.role.Capability;
import ec.com.smx.bkp.vo.unit.UnitUpdateRequest;
import java.util.UUID;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.doThrow;

class UnitServiceTest {
    private final IUnitRepository units = mock(IUnitRepository.class);
    private final ICapabilityAuthorizationService authorization = mock(ICapabilityAuthorizationService.class);
    private final CatalogDependencyGuard guard = mock(CatalogDependencyGuard.class);
    private final UnitService service = new UnitService(units, mock(IEnterpriseRepository.class), authorization,
        mock(AuthorizationTransactionLock.class), guard);
    private final CatalogContext context = new CatalogContext(1, "subject", "127.0.0.1");

    @Test
    void rejectsLongSearchBeforeConsultingRepositories() {
        assertThrows(IllegalArgumentException.class,
            () -> service.list(context, UUID.randomUUID(), "x".repeat(101), PageRequest.of(0, 10)));
        verifyNoInteractions(units, authorization);
    }

    @Test
    void deniesUnscopedReadWithoutQueryingUnits() {
        UUID enterprise = UUID.randomUUID();
        when(authorization.isAllowed("subject", Capability.UNIT_READ, enterprise, null)).thenReturn(false);
        ResponseStatusException error = assertThrows(ResponseStatusException.class,
            () -> service.list(context, enterprise, "", PageRequest.of(0, 10)));
        assertEquals(HttpStatus.NOT_FOUND, error.getStatusCode());
        verifyNoInteractions(units);
    }

    @Test
    void checksActiveDependentsBeforeDeactivatingUnit() {
        UUID id = UUID.randomUUID();
        UUID enterpriseId = UUID.randomUUID();
        var unit = mock(UnitEntity.class);
        var enterprise = mock(EnterpriseEntity.class);
        when(units.findActive(id)).thenReturn(Optional.of(unit));
        when(unit.getEnterprise()).thenReturn(enterprise);
        when(enterprise.getId()).thenReturn(enterpriseId);
        when(unit.getVersion()).thenReturn(1);
        when(authorization.isAllowed("subject", Capability.UNIT_DEACTIVATE, enterpriseId, null)).thenReturn(true);
        service.deactivate(context, id, 1);
        verify(guard).assertNoActiveDependents(unit);
    }

    @Test
    void rejectsChangingDivisibilityWhenActiveVariantsExist() {
        UUID id = UUID.randomUUID();
        UUID enterpriseId = UUID.randomUUID();
        var unit = mock(UnitEntity.class);
        var enterprise = mock(EnterpriseEntity.class);
        when(units.findActive(id)).thenReturn(Optional.of(unit));
        when(unit.getEnterprise()).thenReturn(enterprise);
        when(unit.getId()).thenReturn(id);
        when(unit.getVersion()).thenReturn(1);
        when(unit.getIndivisible()).thenReturn(true);
        when(enterprise.getId()).thenReturn(enterpriseId);
        when(authorization.isAllowed("subject", Capability.UNIT_UPDATE, enterpriseId, null)).thenReturn(true);
        doThrow(new ResponseStatusException(HttpStatus.CONFLICT, "Active dependent records exist"))
                .when(guard).assertNoActiveDependents(unit);
        var error = assertThrows(ResponseStatusException.class,
                () -> service.update(context, id, new UnitUpdateRequest(1, "DIA", "Día", false)));
        assertEquals(HttpStatus.CONFLICT, error.getStatusCode());
        verify(unit, never()).setIndivisible(false);
        verify(units, never()).flush();
    }

    @Test
    void permitsDescriptiveUpdateWithoutCheckingVariantsWhenDivisibilityIsUnchanged() {
        UUID id = UUID.randomUUID();
        UUID enterpriseId = UUID.randomUUID();
        var unit = mock(UnitEntity.class);
        var enterprise = mock(EnterpriseEntity.class);
        when(units.findActive(id)).thenReturn(Optional.of(unit));
        when(unit.getEnterprise()).thenReturn(enterprise);
        when(unit.getId()).thenReturn(id);
        when(unit.getVersion()).thenReturn(1);
        when(unit.getIndivisible()).thenReturn(true);
        when(enterprise.getId()).thenReturn(enterpriseId);
        when(authorization.isAllowed("subject", Capability.UNIT_UPDATE, enterpriseId, null)).thenReturn(true);
        service.update(context, id, new UnitUpdateRequest(1, "DIA", "Día comercial", true));
        verify(guard, never()).assertNoActiveDependents(unit);
        verify(unit).setName("Día comercial");
    }
}
