package ec.com.smx.bkp.unit.entity;

import ec.com.smx.bkp.common.entity.BookingAuditableEntity;
import ec.com.smx.bkp.enterprise.entity.EnterpriseEntity;
import jakarta.persistence.*;
import java.io.Serial;
import java.util.UUID;
import org.hibernate.annotations.UuidGenerator;

/** Unit associated with an enterprise. */
// JPA entities carry mapped state; behavior is implemented by application services.
@SuppressWarnings("PMD.DataClass")
@Entity
@Table(name = "ssbkptunidad", indexes = {
        @Index(name = "ix_unit_enterprise_status", columnList = "enterprise_uuid,status"),
        @Index(name = "uk_unit_enterprise_code", columnList = "enterprise_uuid,code", unique = true)})
public class UnitEntity extends BookingAuditableEntity {
    @Serial private static final long serialVersionUID = 1L;
    @Id @UuidGenerator(style = UuidGenerator.Style.VERSION_7)
    @Column(name = "unit_uuid", nullable = false, updatable = false)
    private UUID id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "enterprise_uuid", nullable = false, updatable = false)
    private EnterpriseEntity enterprise;
    @Column(name = "code", nullable = false, length = 100)
    private String code;
    @Column(name = "name", nullable = false, length = 200)
    private String name;
    @Column(name = "indivisible", nullable = false)
    private Boolean indivisible;
    @Override public UUID getId() { return id; }
    public EnterpriseEntity getEnterprise() { return enterprise; }
    public void setEnterprise(EnterpriseEntity enterprise) { this.enterprise = enterprise; }
    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    // Preserve the existing JavaBean and serialization property contract.
    @SuppressWarnings("PMD.BooleanGetMethodName")
    public Boolean getIndivisible() { return indivisible; }
    public void setIndivisible(Boolean indivisible) { this.indivisible = indivisible; }
}
