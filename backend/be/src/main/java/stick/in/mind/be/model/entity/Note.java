package stick.in.mind.be.model.entity;
import java.time.Instant;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity 
@Table(name = "notes")
public class Note {
    @Id 
    @GeneratedValue(strategy=GenerationType.IDENTITY)

    private Long id;
    private String content;
    private Long ownerId;
    private boolean finish = false;
    private Integer updateVersion = 1;
    private Instant created_at;
    private Instant updated_at;

    public Long getId() {
        return id;
    }
    public String getContent() {
        return content;
    }
    public Long getOwnerId() {
        return ownerId;
    }
    public boolean getFinish() {
        return finish;
    }
    public Integer getUpdateVersion() {
        return updateVersion;
    }
    public Instant getCreatedAt() {
        return created_at;
    }
    public Instant getUpdatedAt() {
        return updated_at;
    }

    public void setContent(String newContent) {
        content = newContent;
    }
    public void setOwnerId(Long newOwnerId) {
        ownerId = newOwnerId;
    }
    public void setFinish(boolean newFinish) {
        finish = newFinish;
    }
    public void setUpdateVersion(Integer newUpdateVersion) {
        updateVersion = newUpdateVersion;
    }
    public void setCreatedAt(Instant newCreatedAt) {
        created_at = newCreatedAt;
    }
    public void setUpdatedAt(Instant newUpdatedAt) {
        updated_at = newUpdatedAt;
    }
}
