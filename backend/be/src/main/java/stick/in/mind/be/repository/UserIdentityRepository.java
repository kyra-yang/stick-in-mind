package stick.in.mind.be.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import stick.in.mind.be.model.entity.UserIdentity;

public interface UserIdentityRepository extends JpaRepository<UserIdentity, UserIdentity.IdentityKey>{

}
