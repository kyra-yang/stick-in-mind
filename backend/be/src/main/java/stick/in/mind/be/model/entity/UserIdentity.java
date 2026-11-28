package stick.in.mind.be.model.entity;

import java.io.Serializable;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.IdClass;
import jakarta.persistence.Table;
import lombok.Data;

@Entity
@Table(name = "user_identities")
@IdClass(UserIdentity.IdentityKey.class)
@Data
public class UserIdentity {
    @Id
    private String provider;
    @Id
    private String providerUserId;
    
    private Long userId;

    @Data
    public static class IdentityKey implements Serializable {
        private String provider;
        private String providerUserId;
    }
}