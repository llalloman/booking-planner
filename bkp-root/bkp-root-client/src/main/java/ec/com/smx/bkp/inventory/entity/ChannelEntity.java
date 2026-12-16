package ec.com.smx.bkp.inventory.entity;

import ec.com.smx.bkp.common.entity.BookingAuditableEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.io.Serial;
import java.util.UUID;
import org.hibernate.annotations.UuidGenerator;

/** Channel taxonomy entry; it does not itself represent inventory. */
@SuppressWarnings("PMD.DataClass")
@Entity
@Table(name = "ssbkptcanal")
public class ChannelEntity extends BookingAuditableEntity {
    @Serial private static final long serialVersionUID = 1L;

    @Id
    @UuidGenerator(style = UuidGenerator.Style.VERSION_7)
    @Column(name = "canal_uuid", nullable = false, updatable = false)
    private UUID id;

    @Column(name = "code", columnDefinition = "text")
    private String code;

    @Column(name = "name", columnDefinition = "text")
    private String name;

    @Override public UUID getId() { return id; }
    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
}
