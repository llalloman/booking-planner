package ec.com.smx.bkp.vo.unit;
import ec.com.smx.bkp.vo.common.AuditInfo;
import java.util.UUID;
public record UnitResponse(UUID id, UUID enterpriseId, Integer version, String code, String name,
        Boolean indivisible, AuditInfo audit) { }
