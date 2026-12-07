package stick.in.mind.be.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import stick.in.mind.be.model.entity.Embedding;

public interface EmbeddingRepository extends JpaRepository<Embedding, Long> {
}