package sr3u.showvisitskeeper.config;

import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import sr3u.showvisitskeeper.service.ImageStorageService;

/**
 * Гарантировать наличие таблицы {@code images} (id uuid, path локальный путь) на постоянных БД,
 * где Hibernate не пересоздаёт схему.
 */
@Component
@RequiredArgsConstructor
public class ImageSchemaBootstrap implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(ImageSchemaBootstrap.class);

    private final JdbcTemplate jdbcTemplate;
    private final ImageStorageService imageStorageService;

    @Override
    public void run(ApplicationArguments args) {
        try {
            jdbcTemplate.execute("CREATE TABLE IF NOT EXISTS images (id UUID PRIMARY KEY, path VARCHAR(8192) NOT NULL)");
        } catch (Exception e) {
            log.warn("Cannot ensure images table: {}", e.getMessage());
        }
        try {
            imageStorageService.ensurePlaceholderImages();
        } catch (Exception e) {
            log.warn("Cannot ensure placeholder images: {}", e.getMessage());
        }
    }
}
