package sr3u.showvisitskeeper.entities;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.PostLoad;
import jakarta.persistence.PostPersist;
import jakarta.persistence.Table;
import jakarta.persistence.Transient;
import org.springframework.data.domain.Persistable;

import java.util.UUID;

/**
 * Картинка, сохранённая локально. {@code path} — локальный путь к файлу изображения.
 */
@Entity
@Table(name = "images")
public class ImageEntity implements Persistable<UUID> {

    @Id
    @Column(name = "id")
    private UUID id;

    @Column(name = "path", length = 8192, nullable = false)
    private String path;

    @Transient
    private boolean isNew = true;

    public ImageEntity() {
    }

    public ImageEntity(UUID id, String path) {
        this.id = id;
        this.path = path;
    }

    /** id картинки. */
    @Override
    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    /** Локальный путь к файлу изображения. */
    public String getPath() {
        return path;
    }

    public void setPath(String path) {
        this.path = path;
    }

    @Override
    public boolean isNew() {
        return isNew;
    }

    public void setNew(boolean aNew) {
        isNew = aNew;
    }

    @PostLoad
    @PostPersist
    void markNotNew() {
        this.isNew = false;
    }

    /** Создать новую картинку. */
    public static ImageEntity create(UUID id, String path) {
        ImageEntity entity = new ImageEntity(id, path);
        entity.isNew = true;
        return entity;
    }
}
