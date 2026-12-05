package sr3u.showvisitskeeper.repo.repositories;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import sr3u.showvisitskeeper.entities.VenueEntity;
import sr3u.showvisitskeeper.util.SearchText;

import java.util.Collection;
import java.util.UUID;

@Repository
public interface VenueRepository extends JpaRepository<VenueEntity, UUID> {
    Collection<VenueEntity> findByShortName(String shortName);

    /**
     * Подстроковый поиск без учёта регистра и с учётом взаимозаменяемых букв
     * (например «ё»/«е»): сопоставление выполняется на стороне БД,
     * см. {@link SearchText#likePattern(String)}.
     */
    default Collection<VenueEntity> findByShortNameContainingIgnoreCase(String searchString) {
        return findByShortNameContainingIgnoreCasePattern(SearchText.likePattern(searchString));
    }

    @Query(value = "SELECT v.* FROM VENUES v "
            + "WHERE translate(lower(v.SHORT_NAME), 'ёЁ', 'ее') LIKE :pattern ESCAPE '\\'",
            nativeQuery = true)
    Collection<VenueEntity> findByShortNameContainingIgnoreCasePattern(@Param("pattern") String pattern);
}
