package stick.in.mind.be.model.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity 
@Table(name = "users")
public class User {
    @Id 
    @GeneratedValue(strategy=GenerationType.IDENTITY)

    private Long id;
    private String username;
    private String email;

    public Long getId() {
        return id;
    }
    public String getUserName() {
        return username;
    }
    public String getEmail() {
        return email;
    }

    public void setUsername(String newName) {
        username = newName;
    }
    public void setEmail(String newEmail) {
        email = newEmail;
    }
}
