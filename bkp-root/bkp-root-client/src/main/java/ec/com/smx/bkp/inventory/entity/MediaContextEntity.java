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

/** Context type associated with a commercial medium. */
@SuppressWarnings("PMD.DataClass")
@Entity
@Table(name = "ssbkptmediocontexto", indexes = @Index(name = "ix_media_context_media", columnList = "medio_uuid"))
public class MediaContextEntity extends BookingAuditableEntity {
    @Serial private static final long serialVersionUID = 1L;

    @Id
    @UuidGenerator(style = UuidGenerator.Style.VERSION_7)
    @Column(name = "mediocontexto_uuid", nullable = false, updatable = false)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "medio_uuid", nullable = false)
    private MediaEntity media;

    @Column(name = "context_type", columnDefinition = "text")
    private String contextType;

    @Override public UUID getId() { return id; }
    public MediaEntity getMedia() { return media; }
    public void setMedia(MediaEntity media) { this.media = media; }
    public String getContextType() { return contextType; }
    public void setContextType(String contextType) { this.contextType = contextType; }
}
