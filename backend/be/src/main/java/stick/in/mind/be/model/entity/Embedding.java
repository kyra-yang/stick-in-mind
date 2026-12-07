package stick.in.mind.be.model.entity;

import java.time.Instant;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "embeddings")
public class Embedding {
    @Id
    private Long noteId;

    // Store the 384-dimensional vector as a PostgreSQL REAL array
    @JdbcTypeCode(SqlTypes.ARRAY)
    private float[] content;

    private Integer updateVersion;
    private Instant createdAt;

    public Long getNoteId() {
        return noteId;
    }
    public float[] getContent() {
        return content;
    }
    public Integer getUpdateVersion() {
        return updateVersion;
    }
    public Instant getCreatedAt() {
        return createdAt;
    }


    public void setNoteId(Long noteId) {
        this.noteId = noteId;
    }
    public void setContent(float[] content) {
        this.content = content;
    }
    public void setUpdateVersion(Integer updateVersion) {
        this.updateVersion = updateVersion;
    }
    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }
}