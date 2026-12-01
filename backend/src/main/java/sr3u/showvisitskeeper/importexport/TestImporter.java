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

    /** Значения: {@code auto} (по умолчанию) и {@code never}. */
    static final String IMPORT_ON_STARTUP_PROPERTY = "app.db.import.on.startup";
    static final String IMPORT_ON_STARTUP_AUTO = "auto";
    static final String IMPORT_ON_STARTUP_NEVER = "never";

    @Value("${import.file.xls:theaters.xls}")
    String file;
    @Value("${app.db.drop.all.on.restart:false}")
    boolean drop = false;
    @Value("${app.db.import.on.startup:auto}")
    String importOnStartup = IMPORT_ON_STARTUP_AUTO;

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
        String dbKind = DatabaseUrls.kind(url);
        boolean inMemory = DatabaseUrls.isInMemory(url);
        long existingRows = countRows();

        if (IMPORT_ON_STARTUP_NEVER.equalsIgnoreCase(importOnStartup)) {
            log.info("[init] XLS import disabled ({}={}); database: {}, existing rows: {}",
                    IMPORT_ON_STARTUP_PROPERTY, importOnStartup, dbKind, describeRows(existingRows));
            return;
        }

        // XLS — стартовые данные для пустой БД, а не источник истины при каждом деплое.
        // На постоянной БД запуск импорта после старта приложения мог бы перезаписать
        // изменения, сохранённые через API. Очистка также разрешена только для in-memory БД.
        if (!inMemory) {
            if (existingRows > 0) {
                if (drop) {
                    log.warn("[dropIfNeeded] cleanup skipped: {} is not an in-memory database. "
                            + "Set app.db.drop.all.on.restart=false in the production config.", dbKind);
                }
                log.info("[init] XLS import skipped: {} already contains {} rows; existing data is never overwritten",
                        dbKind, existingRows);
                return;
            }
            if (existingRows < 0) {
                // Не смогли убедиться, что постоянная БД пуста — безопаснее не импортировать.
                log.warn("[init] XLS import skipped: cannot verify that {} is empty, refusing to import into a "
                        + "persistent database. Set {}={} to silence this message or import manually.",
                        dbKind, IMPORT_ON_STARTUP_PROPERTY, IMPORT_ON_STARTUP_NEVER);
                return;
            }
            log.info("[init] XLS import allowed: {} is persistent but empty", dbKind);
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
        try (FileInputStream inputStream = new FileInputStream(file)) {
            dropIfNeeded();
            importAll(inputStream);
        }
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

    /**
     * @return суммарное количество строк во всех репозиториях,
     * или {@code -1}, если проверить это невозможно.
     */
    private long countRows() {
        if (repositories == null || repositories.isEmpty()) {
            return -1L;
        }
        try {
            return repositories.stream().mapToLong(CrudRepository::count).sum();
        } catch (RuntimeException e) {
            log.warn("[init] cannot count existing rows: {}", e.toString());
            return -1L;
        }
    }

    private static String describeRows(long rows) {
        return rows < 0 ? "unknown" : Long.toString(rows);
    }

    private String dataSourceUrl() {
        try (Connection connection = dataSource.getConnection()) {
            return connection.getMetaData().getURL();
        } catch (SQLException e) {
            log.warn("[init] cannot determine database URL: {}", e.getMessage());
            return null;
        }
    }

    private void importAll(FileInputStream inputStream) {
        List<ImportItem> importItems = xlsImporter.read(inputStream);
        saver.save(importItems);
        log.info("[importAll] done!");
    }
}
