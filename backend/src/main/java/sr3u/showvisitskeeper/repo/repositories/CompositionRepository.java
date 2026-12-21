package sr3u.showvisitskeeper.repo.repositories;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import sr3u.showvisitskeeper.entities.CompositionEntity;
import sr3u.showvisitskeeper.util.SearchText;

import java.util.Collection;
import java.util.UUID;

@Repository
public interface CompositionRepository extends JpaRepository<CompositionEntity, UUID> {

    Collection<CompositionEntity> findByNameAndComposerIdsIn(String name, Collection<UUID> composerIds);

    Collection<CompositionEntity> findByName(String name);

    Collection<CompositionEntity> findByNameContainingOrTypeIdIn(String name, Collection<UUID> types);

    /**
     * Подстроковый поиск без учёта регистра и с учётом взаимозаменяемых букв
     * (например «ё»/«е»): сопоставление выполняется на стороне БД,
     * см. {@link SearchText#likePattern(String)}.
     */
    default Collection<CompositionEntity> findByNameContainingIgnoreCase(String name) {
        return findByNameContainingIgnoreCasePattern(SearchText.likePattern(name));
    }

    @Query(value = "SELECT c.* FROM COMPOSITION c "
            + "WHERE translate(lower(c.NAME), 'ёЁ', 'ее') LIKE :pattern ESCAPE '\\'",
            nativeQuery = true)
    Collection<CompositionEntity> findByNameContainingIgnoreCasePattern(@Param("pattern") String pattern);

    /**
     * Подстроковый поиск по полному названию без учёта регистра и с учётом взаимозаменяемых букв
     * (например «ё»/«е»): сопоставление выполняется на стороне БД,
     * см. {@link SearchText#likePattern(String)}.
     */
    default Collection<CompositionEntity> findByFullNameContainingIgnoreCase(String fullName) {
        return findByFullNameContainingIgnoreCasePattern(SearchText.likePattern(fullName));
    }

    @Query(value = "SELECT c.* FROM COMPOSITION c "
            + "WHERE translate(lower(c.FULL_NAME), 'ёЁ', 'ее') LIKE :pattern ESCAPE '\\'",
            nativeQuery = true)
    Collection<CompositionEntity> findByFullNameContainingIgnoreCasePattern(@Param("pattern") String pattern);

    Collection<CompositionEntity> findByComposerIds(UUID personId);

    Collection<CompositionEntity> findByTypeId(UUID typeId);
}
