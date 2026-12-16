package ec.com.smx.bkp.inventory.entity;

import ec.com.smx.bkp.common.entity.BookingAuditableEntity;
import ec.com.smx.bkp.unit.entity.UnitEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.io.Serial;
import java.math.BigDecimal;
import java.util.UUID;
import org.hibernate.annotations.UuidGenerator;

/** Commercial variant belonging to a medium. */
@SuppressWarnings("PMD.DataClass")
@Entity
@Table(name = "ssbkptvariante", indexes = {
        @Index(name = "ix_variant_media", columnList = "medio_uuid"),
        @Index(name = "ix_variant_unit", columnList = "unit_uuid")})
public class VariantEntity extends BookingAuditableEntity {
    @Serial private static final long serialVersionUID = 1L;

    @Id
    @UuidGenerator(style = UuidGenerator.Style.VERSION_7)
    @Column(name = "variante_uuid", nullable = false, updatable = false)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "medio_uuid", nullable = false)
    private MediaEntity media;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "unit_uuid")
    private UnitEntity unit;

    @Column(name = "code", columnDefinition = "text")
    private String code;
    @Column(name = "name", columnDefinition = "text")
    private String name;
    @Column(name = "width_mm", columnDefinition = "numeric")
    private BigDecimal widthMm;
    @Column(name = "height_mm", columnDefinition = "numeric")
    private BigDecimal heightMm;

    @Override public UUID getId() { return id; }
    public MediaEntity getMedia() { return media; }
    public void setMedia(MediaEntity media) { this.media = media; }
    public UnitEntity getUnit() { return unit; }
    public void setUnit(UnitEntity unit) { this.unit = unit; }
    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public BigDecimal getWidthMm() { return widthMm; }
    public void setWidthMm(BigDecimal widthMm) { this.widthMm = widthMm; }
    public BigDecimal getHeightMm() { return heightMm; }
    public void setHeightMm(BigDecimal heightMm) { this.heightMm = heightMm; }
}
