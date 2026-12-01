package sr3u.showvisitskeeper.importexport;

import jakarta.annotation.PostConstruct;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.repository.CrudRepository;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import sr3u.showvisitskeeper.entities.ImportEntity;
import sr3u.showvisitskeeper.repo.repositories.ImportRepository;
import sr3u.showvisitskeeper.util.DatabaseUrls;

import javax.sql.DataSource;
import java.io.FileInputStream;
import java.io.FileNotFoundException;
import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.sql.Connection;
import java.sql.SQLException;
import java.util.List;
import java.util.Optional;

@Slf4j
@Component
public class TestImporter {

    @Value("${import.file.xls:theaters.xls}")
    String file;
    @Value("${app.db.drop.all.on.restart:false}")
    boolean drop = false;

    @Autowired
    XlsImporter xlsImporter;
    @Autowired
    Saver saver;
    @Autowired
    List<JpaRepository<?, ?>> repositories;

    @Autowired
    ImportRepository importRepository;

    @Autowired
    DataSource dataSource;


    @PostConstruct
    public void init() {
        try {
            doImport();
        } catch (IOException e) {
            // XLS-импорт необязателен для старта: файл может отсутствовать
            log.warn("[init] XLS import skipped, cannot read file '{}': {}", file, e.getMessage());
        }
    }

    private void doImport() throws IOException {
        String url = dataSourceUrl();
        boolean inMemory = DatabaseUrls.isInMemory(url);

        // XLS — стартовые данные для пустой БД, а не источник истины при каждом деплое.
        // На постоянной БД запуск импорта после старта приложения мог бы перезаписать
        // изменения, сохранённые через API. Очистка также разрешена только для in-memory БД.
        if (!inMemory && hasAnyData()) {
            if (drop) {
                log.warn("[dropIfNeeded] cleanup skipped: {} is not an in-memory database. "
                        + "Set app.db.drop.all.on.restart=false in the production config.", DatabaseUrls.kind(url));
            }
            log.info("[init] XLS import skipped on persistent database with existing data; no changes are overwritten");
            return;
        }

        boolean forceReimport = drop && inMemory;
        String md5 = null;
        try (InputStream is = Files.newInputStream(Paths.get(file))) {
            md5 = org.apache.commons.codec.digest.DigestUtils.md5Hex(is);
            Optional<ImportEntity> lastImport = importRepository.findByFile(file);
            String finalMd = md5;
            if (lastImport.map(li -> finalMd.equalsIgnoreCase(li.getMd5())).orElse(false) && !forceReimport) {
                log.info("[init] File has not changed, skipping import");
                return;
            }
        }
        FileInputStream inputStream = new FileInputStream(file);
        dropIfNeeded();
        importAll(inputStream);
        if(md5 != null) {
            importRepository.deleteByFile(file);
            importRepository.saveAndFlush(ImportEntity.builder()
                    .file(file)
                    .md5(md5)
                    .build());
        }
    }

    @Transactional
    public void dropIfNeeded() {
        if (!drop) {
            return;
        }
        String url = dataSourceUrl();
        if (!DatabaseUrls.isInMemory(url)) {
            log.warn("[dropIfNeeded] cleanup skipped: {} is not an in-memory database. "
                    + "Set app.db.drop.all.on.restart=false in the production config.", DatabaseUrls.kind(url));
            return;
        }
        repositories.forEach(CrudRepository::deleteAll);
    }

    private boolean hasAnyData() {
        return repositories.stream().anyMatch(repository -> repository.count() > 0);
    }

    private String dataSourceUrl() {
        try (Connection connection = dataSource.getConnection()) {
            return connection.getMetaData().getURL();
        } catch (SQLException e) {
            log.warn("[dropIfNeeded] cannot determine database URL: {}", e.getMessage());
            return null;
        }
    }

    private void importAll(FileInputStream inputStream) {
        List<ImportItem> importItems = xlsImporter.read(inputStream);
        saver.save(importItems);
        log.info("[importAll] done!");
    }
}
