package sr3u.showvisitskeeper.repo.repositories;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import sr3u.showvisitskeeper.entities.PersonEntity;
import sr3u.showvisitskeeper.util.SearchText;

import java.util.Collection;
import java.util.UUID;

@Repository
public interface PersonRepository extends JpaRepository<PersonEntity, UUID> {
    Collection<PersonEntity> findByShortName(String shortName);

    Collection<PersonEntity> findByTypeAndShortName(PersonEntity.Type type, String shortName);

    /**
     * Подстроковый поиск без учёта регистра и с учётом взаимозаменяемых букв
     * (например «ё»/«е»): сопоставление выполняется на стороне БД,
     * см. {@link SearchText#likePattern(String)}.
     */
    default Collection<PersonEntity> findByShortNameContainingIgnoreCase(String shortName) {
        return findByShortNameContainingIgnoreCasePattern(SearchText.likePattern(shortName));
    }

    @Query(value = "SELECT p.* FROM PERSONS p "
            + "WHERE translate(lower(p.SHORT_NAME), 'ёЁ', 'ее') LIKE :pattern ESCAPE '\\'",
            nativeQuery = true)
    Collection<PersonEntity> findByShortNameContainingIgnoreCasePattern(@Param("pattern") String pattern);

    /**
     * Подстроковый поиск без учёта регистра и с учётом взаимозаменяемых букв
     * (например «ё»/«е»): сопоставление выполняется на стороне БД,
     * см. {@link SearchText#likePattern(String)}.
     */
    default Collection<PersonEntity> findByFullNameContainingIgnoreCase(String searchString) {
        return findByFullNameContainingIgnoreCasePattern(SearchText.likePattern(searchString));
    }

    @Query(value = "SELECT p.* FROM PERSONS p "
            + "WHERE translate(lower(p.FULL_NAME), 'ёЁ', 'ее') LIKE :pattern ESCAPE '\\'",
            nativeQuery = true)
    Collection<PersonEntity> findByFullNameContainingIgnoreCasePattern(@Param("pattern") String pattern);

}
