package sr3u.showvisitskeeper.repo.repositories;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import sr3u.showvisitskeeper.entities.CompositionTypeEntity;
import sr3u.showvisitskeeper.util.SearchText;

import java.util.Collection;
import java.util.UUID;

@Repository
public interface CompositionTypeRepository extends JpaRepository<CompositionTypeEntity, UUID> {
    Collection<CompositionTypeEntity> findByValue(String value);

    Collection<CompositionTypeEntity> findByShortName(String shortName);

    /**
     * Подстроковый поиск без учёта регистра и с учётом взаимозаменяемых букв
     * (например «ё»/«е»): сопоставление выполняется на стороне БД,
     * см. {@link SearchText#likePattern(String)}.
     */
    default Collection<CompositionTypeEntity> findByValueContainingIgnoreCase(String searchString) {
        return findByValueContainingIgnoreCasePattern(SearchText.likePattern(searchString));
    }

    @Query(value = "SELECT t.* FROM SHOW_TYPES t "
            + "WHERE translate(lower(t.STR_VALUE), 'ёЁ', 'ее') LIKE :pattern ESCAPE '\\'",
            nativeQuery = true)
    Collection<CompositionTypeEntity> findByValueContainingIgnoreCasePattern(@Param("pattern") String pattern);

    /**
     * Подстроковый поиск без учёта регистра и с учётом взаимозаменяемых букв
     * (например «ё»/«е»): сопоставление выполняется на стороне БД,
     * см. {@link SearchText#likePattern(String)}.
     */
    default Collection<CompositionTypeEntity> findByShortNameContainingIgnoreCase(String searchString) {
        return findByShortNameContainingIgnoreCasePattern(SearchText.likePattern(searchString));
    }

    @Query(value = "SELECT t.* FROM SHOW_TYPES t "
            + "WHERE translate(lower(t.SHORT_NAME), 'ёЁ', 'ее') LIKE :pattern ESCAPE '\\'",
            nativeQuery = true)
    Collection<CompositionTypeEntity> findByShortNameContainingIgnoreCasePattern(@Param("pattern") String pattern);

}
