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

/** Label belonging to a channel. */
@SuppressWarnings("PMD.DataClass")
@Entity
@Table(name = "ssbkptcanalatributo", indexes = @Index(name = "ix_channel_attribute_channel", columnList = "canal_uuid"))
public class ChannelAttributeEntity extends BookingAuditableEntity {
    @Serial private static final long serialVersionUID = 1L;

    @Id
    @UuidGenerator(style = UuidGenerator.Style.VERSION_7)
    @Column(name = "canalatributo_uuid", nullable = false, updatable = false)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "canal_uuid", nullable = false)
    private ChannelEntity channel;

    @Column(name = "label", columnDefinition = "text")
    private String label;

    @Override public UUID getId() { return id; }
    public ChannelEntity getChannel() { return channel; }
    public void setChannel(ChannelEntity channel) { this.channel = channel; }
    public String getLabel() { return label; }
    public void setLabel(String label) { this.label = label; }
}
