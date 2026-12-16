package ec.com.smx.bkp.inventory.entity;

import ec.com.smx.bkp.common.entity.BookingAuditableEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.io.Serial;
import java.util.UUID;
import org.hibernate.annotations.UuidGenerator;

/** Commercial medium classified under a channel. */
@SuppressWarnings("PMD.DataClass")
@Entity
@Table(name = "ssbkptmedio", indexes = @Index(name = "ix_media_channel", columnList = "canal_uuid"))
public class MediaEntity extends BookingAuditableEntity {
    @Serial private static final long serialVersionUID = 1L;

    @Id
    @UuidGenerator(style = UuidGenerator.Style.VERSION_7)
    @Column(name = "medio_uuid", nullable = false, updatable = false)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "canal_uuid", nullable = false)
    private ChannelEntity channel;

    @Column(name = "code", columnDefinition = "text")
    private String code;
    @Column(name = "name", columnDefinition = "text")
    private String name;
    @Column(name = "scope", columnDefinition = "text")
    private String scope;
    @Column(name = "inventory_model", columnDefinition = "text")
    private String inventoryModel;

    @Override public UUID getId() { return id; }
    public ChannelEntity getChannel() { return channel; }
    public void setChannel(ChannelEntity channel) { this.channel = channel; }
    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getScope() { return scope; }
    public void setScope(String scope) { this.scope = scope; }
    public String getInventoryModel() { return inventoryModel; }
    public void setInventoryModel(String inventoryModel) { this.inventoryModel = inventoryModel; }
}
