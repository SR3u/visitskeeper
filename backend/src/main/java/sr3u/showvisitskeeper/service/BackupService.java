package sr3u.showvisitskeeper.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.persistence.EntityManager;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import sr3u.showvisitskeeper.entities.CompositionEntity;
import sr3u.showvisitskeeper.entities.CompositionTypeEntity;
import sr3u.showvisitskeeper.entities.ImageEntity;
import sr3u.showvisitskeeper.entities.ImportEntity;
import sr3u.showvisitskeeper.entities.PersonEntity;
import sr3u.showvisitskeeper.entities.ProductionEntity;
import sr3u.showvisitskeeper.entities.Role;
import sr3u.showvisitskeeper.entities.UserEntity;
import sr3u.showvisitskeeper.entities.VenueEntity;
import sr3u.showvisitskeeper.entities.VisitEntity;
import sr3u.showvisitskeeper.exceptions.BadRequestException;
import sr3u.showvisitskeeper.exceptions.NotFoundException;
import sr3u.showvisitskeeper.repo.repositories.CompositionRepository;
import sr3u.showvisitskeeper.repo.repositories.CompositionTypeRepository;
import sr3u.showvisitskeeper.repo.repositories.ImageRepository;
import sr3u.showvisitskeeper.repo.repositories.ImportRepository;
import sr3u.showvisitskeeper.repo.repositories.PersonRepository;
import sr3u.showvisitskeeper.repo.repositories.ProductionRepository;
import sr3u.showvisitskeeper.repo.repositories.UserRepository;
import sr3u.showvisitskeeper.repo.repositories.VenueRepository;
import sr3u.showvisitskeeper.repo.repositories.VisitRepository;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.nio.file.AtomicMoveNotSupportedException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.nio.file.attribute.AclEntry;
import java.nio.file.attribute.AclEntryPermission;
import java.nio.file.attribute.AclEntryType;
import java.nio.file.attribute.AclFileAttributeView;
import java.nio.file.attribute.PosixFilePermission;
import java.nio.file.attribute.PosixFilePermissions;
import java.nio.file.attribute.UserPrincipal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.EnumSet;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Stream;
import java.util.zip.ZipEntry;
import java.util.zip.ZipFile;
import java.util.zip.ZipOutputStream;

/**
 * Создание и восстановление резервных копий (ADMIN).
 *
 * <p>Формат бэкапа — ZIP-архив:</p>
 * <ul>
 *   <li>{@code images/} — копия папки картинок ({@code app.images.storage-dir});</li>
 *   <li>{@code data/} — файлы с JSON-массивами всех сущностей; вложенные сущности
 *       заменяются своими id (UUID);</li>
 * </ul>
 */
@Service
@RequiredArgsConstructor
public class BackupService {

    private static final Logger log = LoggerFactory.getLogger(BackupService.class);

    public static final String IMAGES_DIR = "images";
    public static final String DATA_DIR = "data";

    public static final String PERSONS_FILE = "persons.json";
    public static final String COMPOSITIONS_FILE = "compositions.json";
    public static final String COMPOSITION_TYPES_FILE = "composition_types.json";
    public static final String PRODUCTIONS_FILE = "productions.json";
    public static final String VENUES_FILE = "venues.json";
    public static final String VISITS_FILE = "visits.json";
    public static final String IMAGES_FILE = "images.json";
    public static final String USERS_FILE = "users.json";
    public static final String IMPORTS_FILE = "imports.json";

    public static final List<String> DATA_FILES = List.of(
            PERSONS_FILE, COMPOSITIONS_FILE, COMPOSITION_TYPES_FILE, PRODUCTIONS_FILE,
            VENUES_FILE, VISITS_FILE, IMAGES_FILE, USERS_FILE, IMPORTS_FILE);

    public static final String DEFAULT_BACKUPS_DIR = "/visitskeeper/storage/backups";

    /** POSIX: read+write for owner, group, others (0666); execute bits are not added. */
    private static final Set<PosixFilePermission> BACKUP_FILE_PERMISSIONS =
            PosixFilePermissions.fromString("rw-rw-rw-");

    private static final DateTimeFormatter BACKUP_NAME_TIME = DateTimeFormatter.ofPattern("yyyyMMdd-HHmmss");

    private final PersonRepository personRepository;
    private final CompositionRepository compositionRepository;
    private final CompositionTypeRepository compositionTypeRepository;
    private final ProductionRepository productionRepository;
    private final VenueRepository venueRepository;
    private final VisitRepository visitRepository;
    private final ImageRepository imageRepository;
    private final UserRepository userRepository;
    private final ImportRepository importRepository;
    private final ImageStorageService imageStorageService;
    private final ObjectMapper objectMapper;
    private final EntityManager entityManager;

    @Value("${app.backups.storage-dir:}")
    private String backupsStorageDir;

    // ------------------------------------------------------------------
    // Формат
    // ------------------------------------------------------------------

    public record BackupInfo(String id, String name, long size, String createdAt) {
    }

    public record RestoreResult(String name, boolean restored, Map<String, Integer> counts) {
    }

    /** Человек (PERSONS); вложенных сущностей нет. */
    public record PersonBackup(
            UUID id,
            String shortName,
            PersonEntity.Type type,
            LocalDateTime createdAt,
            String fullName,
            String avatarUrl
    ) {
    }

    /** Тип произведения (SHOW_TYPES). */
    public record CompositionTypeBackup(
            UUID id,
            String value,
            String shortName,
            LocalDateTime createdAt,
            String avatarUrl
    ) {
    }

    /** Произведение (COMPOSITION); composerIds — id композиторов, typeId — id типа. */
    public record CompositionBackup(
            UUID id,
            String name,
            LocalDateTime createdAt,
            UUID typeId,
            Set<UUID> composerIds,
            String fullName,
            String avatarUrl
    ) {
    }

    /** Постановка (PRODUCTIONS); compositionId — id произведения, directorIds — id режиссёров. */
    public record ProductionBackup(
            UUID id,
            UUID compositionId,
            String notes,
            String avatarUrl,
            Set<UUID> directorIds
    ) {
    }

    /** Площадка (VENUES). */
    public record VenueBackup(
            UUID id,
            String shortName,
            String fullName,
            String avatarUrl,
            LocalDateTime createdAt
    ) {
    }

    /** Визит (VISITS); все связи — UUID-ссылки. */
    public record VisitBackup(
            UUID id,
            LocalDate date,
            Set<UUID> attendeeIds,
            Set<UUID> artistIds,
            UUID conductorId,
            Set<UUID> productionIds,
            UUID venueId,
            BigDecimal ticketPrice,
            String notes,
            String perceptionHash
    ) {
    }

    /** Картинка (images); файлы — в папке images/. */
    public record ImageBackup(UUID id, String path) {
    }

    /** Пользователь (app_users); personId — id соответствующего PERSON. */
    public record UserBackup(
            UUID id,
            String username,
            String passwordHash,
            Role role,
            UUID personId,
            LocalDateTime createdAt
    ) {
    }

    /** Отметка о выполненном импорте (__IMPORT). */
    public record ImportBackup(UUID id, String md5, String file) {
    }

    // ------------------------------------------------------------------
    // Пути
    // ------------------------------------------------------------------

    /** Папка, в которой хранятся бэкапы (по умолчанию /visitskeeper/storage/backups). */
    public Path backupsDir() {
        if (backupsStorageDir != null && !backupsStorageDir.isBlank()) {
            return Paths.get(backupsStorageDir.trim()).toAbsolutePath().normalize();
        }
        Path imagesDir = imageStorageService.imagesDir();
        if (imagesDir != null) {
            Path parent = imagesDir.getParent();
            if (parent != null) {
                return parent.resolve("backups").toAbsolutePath().normalize();
            }
        }
        return Paths.get(DEFAULT_BACKUPS_DIR).toAbsolutePath().normalize();
    }

    // ------------------------------------------------------------------
    // Создание бэкапа
    // ------------------------------------------------------------------

    @Transactional(readOnly = true)
    public BackupInfo createBackup() {
        List<PersonBackup> persons = personRepository.findAll().stream()
                .map(p -> new PersonBackup(p.getId(), p.getShortName(), p.getType(), p.getCreatedAt(),
                        p.getFullName(), p.getAvatarUrl()))
                .sorted(Comparator.comparing(PersonBackup::id, Comparator.nullsFirst(Comparator.naturalOrder())))
                .toList();
        List<CompositionTypeBackup> compositionTypes = compositionTypeRepository.findAll().stream()
                .map(t -> new CompositionTypeBackup(t.getId(), t.getValue(), t.getShortName(), t.getCreatedAt(),
                        t.getAvatarUrl()))
                .sorted(Comparator.comparing(CompositionTypeBackup::id, Comparator.nullsFirst(Comparator.naturalOrder())))
                .toList();
        List<CompositionBackup> compositions = compositionRepository.findAll().stream()
                .map(c -> new CompositionBackup(c.getId(), c.getName(), c.getCreatedAt(), c.getTypeId(),
                        copyIds(c.getComposerIds()), c.getFullName(), c.getAvatarUrl()))
                .sorted(Comparator.comparing(CompositionBackup::id, Comparator.nullsFirst(Comparator.naturalOrder())))
                .toList();
        List<ProductionBackup> productions = productionRepository.findAll().stream()
                .map(p -> new ProductionBackup(p.getId(), p.getCompositionId(), p.getNotes(), p.getAvatarUrl(),
                        copyIds(p.getDirectorIds())))
                .sorted(Comparator.comparing(ProductionBackup::id, Comparator.nullsFirst(Comparator.naturalOrder())))
                .toList();
        List<VenueBackup> venues = venueRepository.findAll().stream()
                .map(v -> new VenueBackup(v.getId(), v.getShortName(), v.getFullName(), v.getAvatarUrl(),
                        v.getCreatedAt()))
                .sorted(Comparator.comparing(VenueBackup::id, Comparator.nullsFirst(Comparator.naturalOrder())))
                .toList();
        List<VisitBackup> visits = visitRepository.findAll().stream()
                .map(v -> new VisitBackup(v.getId(), v.getDate(), copyIds(v.getAttendeeIds()), copyIds(v.getArtistIds()),
                        v.getConductorId(), copyIds(v.getProductionIds()), v.getVenueId(), v.getTicketPrice(),
                        v.getNotes(), v.getPerceptionHash()))
                .sorted(Comparator.comparing(VisitBackup::id, Comparator.nullsFirst(Comparator.naturalOrder())))
                .toList();
        List<ImageBackup> images = imageRepository.findAll().stream()
                .map(i -> new ImageBackup(i.getId(), i.getPath()))
                .sorted(Comparator.comparing(ImageBackup::id, Comparator.nullsFirst(Comparator.naturalOrder())))
                .toList();
        List<UserBackup> users = userRepository.findAll().stream()
                .map(u -> new UserBackup(u.getId(), u.getUsername(), u.getPasswordHash(),
                        u.getRole() == null ? Role.READ : u.getRole(), u.getPersonId(), u.getCreatedAt()))
                .sorted(Comparator.comparing(UserBackup::id, Comparator.nullsFirst(Comparator.naturalOrder())))
                .toList();
        List<ImportBackup> imports = importRepository.findAll().stream()
                .map(i -> new ImportBackup(i.getId(), i.getMd5(), i.getFile()))
                .sorted(Comparator.comparing(ImportBackup::id, Comparator.nullsFirst(Comparator.naturalOrder())))
                .toList();

        Path backupsDir;
        try {
            backupsDir = backupsDir();
            Files.createDirectories(backupsDir);
        } catch (IOException e) {
            throw new UncheckedIOException("Cannot create backups directory", e);
        }

        String name = generatedBackupName();
        Path target = backupsDir.resolve(name).toAbsolutePath().normalize();
        Path tmp = null;
        try {
            tmp = Files.createTempFile(backupsDir, name + ".", ".tmp");
            try (ZipOutputStream zos = new ZipOutputStream(Files.newOutputStream(tmp), StandardCharsets.UTF_8)) {
                addDirectoryEntry(zos, IMAGES_DIR + "/");
                addDirectoryEntry(zos, DATA_DIR + "/");
                addJsonEntry(zos, DATA_DIR + "/" + PERSONS_FILE, persons);
                addJsonEntry(zos, DATA_DIR + "/" + COMPOSITIONS_FILE, compositions);
                addJsonEntry(zos, DATA_DIR + "/" + COMPOSITION_TYPES_FILE, compositionTypes);
                addJsonEntry(zos, DATA_DIR + "/" + PRODUCTIONS_FILE, productions);
                addJsonEntry(zos, DATA_DIR + "/" + VENUES_FILE, venues);
                addJsonEntry(zos, DATA_DIR + "/" + VISITS_FILE, visits);
                addJsonEntry(zos, DATA_DIR + "/" + IMAGES_FILE, images);
                addJsonEntry(zos, DATA_DIR + "/" + USERS_FILE, users);
                addJsonEntry(zos, DATA_DIR + "/" + IMPORTS_FILE, imports);
                addImages(zos, imageStorageService.imagesDir());
            }
            moveReplacing(tmp, target);
            makeReadWriteForAll(target);
        } catch (IOException e) {
            throw new UncheckedIOException("Cannot create backup " + name, e);
        } finally {
            if (tmp != null) {
                try {
                    Files.deleteIfExists(tmp);
                } catch (IOException ignored) {
                }
            }
        }
        log.info("Created backup {}", target);
        return backupInfo(target);
    }

    private static String generatedBackupName() {
        String timestamp = LocalDateTime.now().format(BACKUP_NAME_TIME);
        String random = UUID.randomUUID().toString().replace("-", "").substring(0, 8);
        return "backup-" + timestamp + "-" + random + ".zip";
    }

    private void addJsonEntry(ZipOutputStream zos, String entryName, Object value) throws IOException {
        byte[] json = objectMapper.writerWithDefaultPrettyPrinter().writeValueAsBytes(value);
        ZipEntry entry = new ZipEntry(entryName);
        zos.putNextEntry(entry);
        zos.write(json);
        zos.closeEntry();
    }

    private static void addDirectoryEntry(ZipOutputStream zos, String name) throws IOException {
        ZipEntry entry = new ZipEntry(name);
        zos.putNextEntry(entry);
        zos.closeEntry();
    }

    private static void addImages(ZipOutputStream zos, Path imagesDir) throws IOException {
        if (imagesDir == null || !Files.isDirectory(imagesDir)) {
            return;
        }
        Path root = imagesDir.toAbsolutePath().normalize();
        List<Path> files;
        try (Stream<Path> stream = Files.walk(root)) {
            files = stream.filter(Files::isRegularFile).sorted().toList();
        }
        for (Path file : files) {
            String relative = root.relativize(file).toString().replace('\\', '/');
            if (relative.isBlank()) {
                continue;
            }
            ZipEntry entry = new ZipEntry(IMAGES_DIR + "/" + relative);
            zos.putNextEntry(entry);
            Files.copy(file, zos);
            zos.closeEntry();
        }
    }

    /**
     * Сделать файл бэкапа читаемым и записываемым для всех пользователей.
     * POSIX: 0666 (без execute). Windows: выдать Everyone read/write, не меняя права владельца.
     */
    private static void makeReadWriteForAll(Path file) {
        try {
            Files.setPosixFilePermissions(file, BACKUP_FILE_PERMISSIONS);
            return;
        } catch (UnsupportedOperationException e) {
            // не POSIX (например, Windows NTFS); пробуем ACL
            grantEveryoneReadWriteOnWindows(file);
            return;
        } catch (IOException e) {
            throw new UncheckedIOException("Cannot set permissions for backup " + file, e);
        }
    }

    private static void grantEveryoneReadWriteOnWindows(Path file) {
        try {
            AclFileAttributeView view = Files.getFileAttributeView(file, AclFileAttributeView.class);
            if (view == null) {
                throw new IOException("POSIX and ACL attributes are not supported for backup permissions");
            }
            UserPrincipal everyone = lookupEveryonePrincipal(file);
            AclEntry grantEveryone = AclEntry.newBuilder()
                    .setType(AclEntryType.ALLOW)
                    .setPrincipal(everyone)
                    .setPermissions(EnumSet.of(
                            AclEntryPermission.READ_DATA,
                            AclEntryPermission.WRITE_DATA,
                            AclEntryPermission.APPEND_DATA,
                            AclEntryPermission.READ_ATTRIBUTES,
                            AclEntryPermission.WRITE_ATTRIBUTES,
                            AclEntryPermission.READ_NAMED_ATTRS,
                            AclEntryPermission.WRITE_NAMED_ATTRS,
                            AclEntryPermission.READ_ACL,
                            AclEntryPermission.DELETE
                    ))
                    .build();
            List<AclEntry> acl = new ArrayList<>(view.getAcl());
            acl.add(0, grantEveryone);
            view.setAcl(acl);
        } catch (IOException e) {
            throw new UncheckedIOException("Cannot set permissions for backup " + file, e);
        } catch (UnsupportedOperationException | SecurityException e) {
            throw new IllegalStateException("Cannot set permissions for backup " + file, e);
        }
    }

    private static UserPrincipal lookupEveryonePrincipal(Path file) throws IOException {
        var lookupService = file.getFileSystem().getUserPrincipalLookupService();
        IOException lastError = null;
        for (String name : List.of("Everyone", "\u0412\u0441\u0435")) { // Windows EN + RU: SID S-1-1-0 (World)
            try {
                return lookupService.lookupPrincipalByName(name);
            } catch (java.nio.file.attribute.UserPrincipalNotFoundException e) {
                lastError = e;
            }
        }
        throw lastError == null ? new IOException("Everyone principal not found") : lastError;
    }

    private static void moveReplacing(Path source, Path target) throws IOException {
        try {
            Files.move(source, target, StandardCopyOption.ATOMIC_MOVE, StandardCopyOption.REPLACE_EXISTING);
        } catch (AtomicMoveNotSupportedException e) {
            Files.move(source, target, StandardCopyOption.REPLACE_EXISTING);
        }
    }

    // ------------------------------------------------------------------
    // Список / скачивание
    // ------------------------------------------------------------------

    /** Список существующих бэкапов (ZIP-архивы в папке бэкапов), новые сверху. */
    public List<BackupInfo> listBackups() {
        Path dir = backupsDir();
        if (!Files.isDirectory(dir)) {
            return List.of();
        }
        List<Path> files;
        try (Stream<Path> stream = Files.list(dir)) {
            files = stream
                    .filter(Files::isRegularFile)
                    .filter(p -> p.getFileName().toString().toLowerCase(Locale.ROOT).endsWith(".zip"))
                    .toList();
        } catch (IOException e) {
            throw new UncheckedIOException("Cannot list backups", e);
        }
        List<BackupInfo> result = new ArrayList<>();
        for (Path file : files) {
            result.add(backupInfo(file.toAbsolutePath().normalize()));
        }
        result.sort(Comparator.comparing(BackupInfo::createdAt, Comparator.nullsFirst(Comparator.naturalOrder())).reversed());
        return result;
    }

    private static BackupInfo backupInfo(Path file) {
        String name = file.getFileName().toString();
        long size = 0;
        String createdAt = null;
        try {
            size = Files.size(file);
            createdAt = Files.getLastModifiedTime(file).toInstant().toString();
        } catch (IOException e) {
            // сохраняем то, что удалось прочитать
        }
        return new BackupInfo(name, name, size, createdAt);
    }

    /** Путь к существующему бэкапу по имени файла (без обхода каталогов). */
    public Path resolveBackup(String name) {
        if (name == null || name.isBlank()) {
            throw new BadRequestException("backup name is required");
        }
        String trimmed = name.trim();
        if (trimmed.equals(".") || trimmed.equals("..")
                || trimmed.contains("/") || trimmed.contains("\\") || trimmed.contains(":")) {
            throw new BadRequestException("invalid backup name");
        }
        if (!trimmed.toLowerCase(Locale.ROOT).endsWith(".zip")) {
            throw new BadRequestException("only .zip backups are supported");
        }
        Path base = backupsDir();
        Path resolved = base.resolve(trimmed).toAbsolutePath().normalize();
        if (!resolved.startsWith(base) || resolved.getParent() == null || !resolved.getParent().equals(base)) {
            throw new BadRequestException("invalid backup name");
        }
        if (!Files.isRegularFile(resolved)) {
            throw new NotFoundException();
        }
        return resolved;
    }

    // ------------------------------------------------------------------
    // Загрузка
    // ------------------------------------------------------------------

    /** Удалить существующий бэкап по имени файла. */
    public void deleteBackup(String name) {
        Path backup = resolveBackup(name);
        try {
            Files.delete(backup);
        } catch (IOException e) {
            throw new UncheckedIOException("Cannot delete backup " + backup, e);
        }
        log.info("Deleted backup {}", backup);
    }

    /** Сохранить загруженный бэкап в папку бэкапов (без восстановления). */
    public BackupInfo uploadBackup(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("file is empty");
        }
        String originalName = file.getOriginalFilename() == null ? "" : file.getOriginalFilename();
        String safeName = sanitizeBackupFileName(originalName);
        Path backupsDir;
        try {
            backupsDir = backupsDir();
            Files.createDirectories(backupsDir);
        } catch (IOException e) {
            throw new UncheckedIOException("Cannot create backups directory", e);
        }
        Path target = uniqueTarget(backupsDir, safeName);
        try {
            file.transferTo(target.toFile());
            makeReadWriteForAll(target);
        } catch (IOException e) {
            throw new UncheckedIOException("Cannot save uploaded backup", e);
        }
        log.info("Uploaded backup {}", target);
        return backupInfo(target);
    }

    private static String sanitizeBackupFileName(String originalName) {
        String name = originalName.replace('\\', '/');
        int slash = name.lastIndexOf('/');
        if (slash >= 0) {
            name = name.substring(slash + 1);
        }
        name = name.trim();
        if (name.isBlank() || name.equals(".") || name.equals("..")) {
            name = "backup.zip";
        }
        if (!name.toLowerCase(Locale.ROOT).endsWith(".zip")) {
            throw new BadRequestException("only .zip backups are supported");
        }
        // Убираем опасные символы из имени, но сохраняем расширение .zip
        String base = name.substring(0, name.length() - ".zip".length()).replaceAll("[\\\\/:*?\"<>|]", "_").trim();
        if (base.isBlank() || base.equals(".") || base.equals("..")) {
            base = "backup";
        }
        return base + ".zip";
    }

    private static Path uniqueTarget(Path dir, String fileName) {
        Path target = dir.resolve(fileName).toAbsolutePath().normalize();
        if (!Files.exists(target)) {
            return target;
        }
        String base = fileName.substring(0, fileName.length() - ".zip".length());
        int i = 1;
        while (true) {
            Path candidate = dir.resolve(base + "-" + i + ".zip").toAbsolutePath().normalize();
            if (!Files.exists(candidate)) {
                return candidate;
            }
            i++;
        }
    }

    // ------------------------------------------------------------------
    // Восстановление
    // ------------------------------------------------------------------

    @Transactional(rollbackFor = Exception.class)
    public RestoreResult restoreBackup(String name) {
        Path backup = resolveBackup(name);
        Map<String, Integer> counts = new HashMap<>();

        try (ZipFile zip = new ZipFile(backup.toFile())) {
            boolean hasData = DATA_FILES.stream().allMatch(fileName -> zip.getEntry(DATA_DIR + "/" + fileName) != null);
            if (!hasData) {
                throw new BadRequestException("backup does not contain complete data/");
            }
            boolean hasImagesDir = zip.getEntry(IMAGES_DIR + "/") != null
                    || zip.stream().anyMatch(entry -> entry.getName().startsWith(IMAGES_DIR + "/"));
            if (!hasImagesDir) {
                throw new BadRequestException("backup does not contain images/");
            }
            List<PersonBackup> persons = readList(zip, PERSONS_FILE, PersonBackup.class);
            List<CompositionTypeBackup> compositionTypes = readList(zip, COMPOSITION_TYPES_FILE, CompositionTypeBackup.class);
            List<CompositionBackup> compositions = readList(zip, COMPOSITIONS_FILE, CompositionBackup.class);
            List<ProductionBackup> productions = readList(zip, PRODUCTIONS_FILE, ProductionBackup.class);
            List<VenueBackup> venues = readList(zip, VENUES_FILE, VenueBackup.class);
            List<VisitBackup> visits = readList(zip, VISITS_FILE, VisitBackup.class);
            List<ImageBackup> images = readList(zip, IMAGES_FILE, ImageBackup.class);
            List<UserBackup> users = readList(zip, USERS_FILE, UserBackup.class);
            List<ImportBackup> imports = readList(zip, IMPORTS_FILE, ImportBackup.class);

            validateRestoreIds(persons, compositionTypes, compositions, productions, venues, visits, images, users, imports);

            // Очистка текущих данных
            visitRepository.deleteAll();
            productionRepository.deleteAll();
            compositionRepository.deleteAll();
            compositionTypeRepository.deleteAll();
            personRepository.deleteAll();
            venueRepository.deleteAll();
            imageRepository.deleteAll();
            importRepository.deleteAll();
            userRepository.deleteAll();
            entityManager.flush();
            entityManager.clear();

            // PERSONS
            List<PersonEntity> personEntities = new ArrayList<>();
            for (PersonBackup p : persons) {
                PersonEntity e = new PersonEntity();
                e.setId(p.id());
                e.setShortName(p.shortName());
                e.setType(p.type());
                e.setCreatedAt(p.createdAt());
                e.setFullName(p.fullName());
                e.setAvatarUrl(p.avatarUrl());
                personEntities.add(e);
            }
            persistAll(personEntities);
            counts.put(PERSONS_FILE, personEntities.size());

            // SHOW_TYPES
            List<CompositionTypeEntity> typeEntities = new ArrayList<>();
            for (CompositionTypeBackup t : compositionTypes) {
                CompositionTypeEntity e = new CompositionTypeEntity();
                e.setId(t.id());
                e.setValue(t.value());
                e.setShortName(t.shortName());
                e.setCreatedAt(t.createdAt());
                e.setAvatarUrl(t.avatarUrl());
                typeEntities.add(e);
            }
            persistAll(typeEntities);
            counts.put(COMPOSITION_TYPES_FILE, typeEntities.size());

            // COMPOSITION
            List<CompositionEntity> compositionEntities = new ArrayList<>();
            for (CompositionBackup c : compositions) {
                CompositionEntity e = new CompositionEntity();
                e.setId(c.id());
                e.setName(c.name());
                e.setCreatedAt(c.createdAt());
                e.setTypeId(c.typeId());
                e.setComposerIds(copyIds(c.composerIds()));
                e.setFullName(c.fullName());
                e.setAvatarUrl(c.avatarUrl());
                compositionEntities.add(e);
            }
            persistAll(compositionEntities);
            counts.put(COMPOSITIONS_FILE, compositionEntities.size());

            // PRODUCTIONS
            List<ProductionEntity> productionEntities = new ArrayList<>();
            for (ProductionBackup p : productions) {
                ProductionEntity e = new ProductionEntity();
                e.setId(p.id());
                e.setCompositionId(p.compositionId());
                e.setNotes(p.notes());
                e.setAvatarUrl(p.avatarUrl());
                e.setDirectorIds(copyIds(p.directorIds()));
                productionEntities.add(e);
            }
            persistAll(productionEntities);
            counts.put(PRODUCTIONS_FILE, productionEntities.size());

            // VENUES
            List<VenueEntity> venueEntities = new ArrayList<>();
            for (VenueBackup v : venues) {
                VenueEntity e = new VenueEntity();
                e.setId(v.id());
                e.setShortName(v.shortName());
                e.setFullName(v.fullName());
                e.setAvatarUrl(v.avatarUrl());
                e.setCreatedAt(v.createdAt());
                venueEntities.add(e);
            }
            persistAll(venueEntities);
            counts.put(VENUES_FILE, venueEntities.size());

            // VISITS
            List<VisitEntity> visitEntities = new ArrayList<>();
            for (VisitBackup v : visits) {
                VisitEntity e = new VisitEntity();
                e.setId(v.id());
                e.setDate(v.date());
                e.setAttendeeIds(copyIds(v.attendeeIds()));
                e.setArtistIds(copyIds(v.artistIds()));
                e.setConductorId(v.conductorId());
                e.setProductionIds(copyIds(v.productionIds()));
                e.setVenueId(v.venueId());
                e.setTicketPrice(v.ticketPrice());
                e.setNotes(v.notes());
                e.setPerceptionHash(v.perceptionHash());
                visitEntities.add(e);
            }
            persistAll(visitEntities);
            counts.put(VISITS_FILE, visitEntities.size());

            // images
            Path imagesDir = imageStorageService.imagesDir();
            replaceImages(zip, imagesDir);
            List<ImageEntity> imageEntities = new ArrayList<>();
            for (ImageBackup i : images) {
                if (i.id() == null) {
                    continue;
                }
                ImageEntity e = ImageEntity.create(i.id(), remapImagePath(i, imagesDir));
                imageEntities.add(e);
            }
            persistAll(imageEntities);
            counts.put(IMAGES_FILE, imageEntities.size());

            // __IMPORT
            List<ImportEntity> importEntities = new ArrayList<>();
            for (ImportBackup i : imports) {
                ImportEntity e = new ImportEntity();
                e.setId(i.id());
                e.setMd5(i.md5());
                e.setFile(i.file());
                importEntities.add(e);
            }
            persistAll(importEntities);
            counts.put(IMPORTS_FILE, importEntities.size());

            // app_users
            List<UserEntity> userEntities = new ArrayList<>();
            for (UserBackup u : users) {
                UserEntity e = new UserEntity();
                e.setId(u.id());
                e.setUsername(u.username());
                e.setPasswordHash(u.passwordHash());
                e.setRole(u.role() == null ? Role.READ : u.role());
                e.setPersonId(u.personId());
                e.setCreatedAt(u.createdAt());
                userEntities.add(e);
            }
            persistAll(userEntities);
            counts.put(USERS_FILE, userEntities.size());
        } catch (java.util.zip.ZipException e) {
            throw new BadRequestException("invalid backup zip: " + e.getMessage());
        } catch (com.fasterxml.jackson.core.JsonProcessingException e) {
            throw new BadRequestException("invalid backup json: " + e.getMessage());
        } catch (IOException e) {
            throw new UncheckedIOException("Cannot read backup " + backup, e);
        }

        // Плейсхолдеры при необходимости
        try {
            imageStorageService.ensurePlaceholderImages();
        } catch (Exception e) {
            log.warn("Cannot ensure placeholder images after restore", e);
        }

        log.info("Restored backup {}", backup);
        return new RestoreResult(backup.getFileName().toString(), true, counts);
    }

    private static void validateRestoreIds(
            List<PersonBackup> persons,
            List<CompositionTypeBackup> compositionTypes,
            List<CompositionBackup> compositions,
            List<ProductionBackup> productions,
            List<VenueBackup> venues,
            List<VisitBackup> visits,
            List<ImageBackup> images,
            List<UserBackup> users,
            List<ImportBackup> imports
    ) {
        requireIds(PERSONS_FILE, persons, PersonBackup::id);
        requireIds(COMPOSITION_TYPES_FILE, compositionTypes, CompositionTypeBackup::id);
        requireIds(COMPOSITIONS_FILE, compositions, CompositionBackup::id);
        requireIds(PRODUCTIONS_FILE, productions, ProductionBackup::id);
        requireIds(VENUES_FILE, venues, VenueBackup::id);
        requireIds(VISITS_FILE, visits, VisitBackup::id);
        requireIds(IMAGES_FILE, images, ImageBackup::id);
        requireIds(USERS_FILE, users, UserBackup::id);
        requireIds(IMPORTS_FILE, imports, ImportBackup::id);
    }

    private static <T> void requireIds(String fileName, List<T> items, java.util.function.Function<T, UUID> idExtractor) {
        for (T item : items) {
            if (item == null || idExtractor.apply(item) == null) {
                throw new BadRequestException("backup data file contains entries without id: " + DATA_DIR + "/" + fileName);
            }
        }
    }

    private void persistAll(Iterable<?> entities) {
        if (entities == null) {
            return;
        }
        org.hibernate.Session session = entityManager.unwrap(org.hibernate.Session.class);
        for (Object entity : entities) {
            if (entity != null) {
                session.replicate(entity, org.hibernate.ReplicationMode.OVERWRITE);
            }
        }
        entityManager.flush();
    }

    private <T> List<T> readList(ZipFile zip, String fileName, Class<T> type) throws IOException {
        ZipEntry entry = zip.getEntry(DATA_DIR + "/" + fileName);
        if (entry == null || entry.isDirectory()) {
            return List.of();
        }
        try (InputStream in = zip.getInputStream(entry)) {
            byte[] json = in.readAllBytes();
            if (json.length == 0) {
                throw new BadRequestException("backup data file is empty: " + DATA_DIR + "/" + fileName);
            }
            List<T> result = objectMapper.readValue(
                    new String(json, StandardCharsets.UTF_8),
                    objectMapper.getTypeFactory().constructCollectionType(List.class, type));
            if (result == null) {
                throw new BadRequestException("backup data file is not a JSON array: " + DATA_DIR + "/" + fileName);
            }
            if (result.stream().anyMatch(java.util.Objects::isNull)) {
                throw new BadRequestException("backup data file contains null entries: " + DATA_DIR + "/" + fileName);
            }
            return result;
        }
    }

    private static String remapImagePath(ImageBackup image, Path imagesDir) {
        String original = image.path() == null ? "" : image.path();
        String fileName = lastSegment(original);
        if (fileName.isBlank()) {
            String id = image.id() == null ? UUID.randomUUID().toString() : image.id().toString();
            fileName = id + ".png";
        }
        Path dir = imagesDir == null
                ? Paths.get(ImageStorageService.DEFAULT_STORAGE_DIR).toAbsolutePath().normalize()
                : imagesDir.toAbsolutePath().normalize();
        return dir.resolve(fileName).toString();
    }

    private static String lastSegment(String value) {
        if (value == null || value.isBlank()) {
            return "";
        }
        String normalized = value.replace('\\', '/');
        int slash = normalized.lastIndexOf('/');
        return slash >= 0 ? normalized.substring(slash + 1) : normalized;
    }

    private static void replaceImages(ZipFile zip, Path imagesDir) throws IOException {
        Path target = imagesDir == null
                ? Paths.get(ImageStorageService.DEFAULT_STORAGE_DIR).toAbsolutePath().normalize()
                : imagesDir.toAbsolutePath().normalize();
        Files.createDirectories(target);

        Path temp = Files.createTempDirectory("backup-restore-images-");
        try {
            extractImages(zip, temp);
            clearDirectory(target);
            copyDirectoryContents(temp, target);
        } finally {
            try {
                clearDirectory(temp);
                Files.deleteIfExists(temp);
            } catch (IOException ignored) {
            }
        }
    }

    private static void extractImages(ZipFile zip, Path targetRoot) throws IOException {
        Path root = targetRoot.toAbsolutePath().normalize();
        Files.createDirectories(root);
        String prefix = IMAGES_DIR + "/";
        var entries = zip.entries();
        while (entries.hasMoreElements()) {
            ZipEntry entry = entries.nextElement();
            String rawName = entry.getName().replace('\\', '/');
            if (!rawName.startsWith(prefix)) {
                continue;
            }
            String relative = rawName.substring(prefix.length());
            if (relative.isBlank()) {
                continue;
            }
            if (relative.startsWith("/") || relative.startsWith("../") || relative.contains("/../")
                    || relative.endsWith("/..") || relative.equals("..")) {
                throw new BadRequestException("invalid image entry in backup: " + rawName);
            }
            boolean directory = entry.isDirectory() || rawName.endsWith("/");
            if (relative.endsWith("/")) {
                relative = relative.substring(0, relative.length() - 1);
            }
            if (relative.isBlank()) {
                continue;
            }
            Path out = root.resolve(relative).toAbsolutePath().normalize();
            if (!out.startsWith(root)) {
                throw new BadRequestException("invalid image entry in backup: " + rawName);
            }
            if (directory) {
                Files.createDirectories(out);
                continue;
            }
            if (out.getParent() != null) {
                Files.createDirectories(out.getParent());
            }
            try (InputStream in = zip.getInputStream(entry)) {
                Files.copy(in, out, StandardCopyOption.REPLACE_EXISTING);
            }
        }
    }

    private static void clearDirectory(Path dir) throws IOException {
        if (dir == null || !Files.isDirectory(dir)) {
            return;
        }
        Path root = dir.toAbsolutePath().normalize();
        List<Path> paths;
        try (Stream<Path> stream = Files.walk(root)) {
            paths = stream.sorted(Comparator.reverseOrder()).toList();
        }
        for (Path p : paths) {
            if (p.equals(root)) {
                continue;
            }
            Files.deleteIfExists(p);
        }
    }

    private static void copyDirectoryContents(Path sourceRoot, Path targetRoot) throws IOException {
        Path source = sourceRoot.toAbsolutePath().normalize();
        Path target = targetRoot.toAbsolutePath().normalize();
        if (!Files.isDirectory(source)) {
            return;
        }
        List<Path> paths;
        try (Stream<Path> stream = Files.walk(source)) {
            paths = stream.toList();
        }
        for (Path p : paths) {
            Path relative = source.relativize(p);
            if (relative.toString().isEmpty()) {
                continue;
            }
            Path out = target.resolve(relative.toString()).toAbsolutePath().normalize();
            if (!out.startsWith(target)) {
                throw new BadRequestException("invalid image entry in backup");
            }
            if (Files.isDirectory(p)) {
                Files.createDirectories(out);
            } else if (Files.isRegularFile(p)) {
                if (out.getParent() != null) {
                    Files.createDirectories(out.getParent());
                }
                Files.copy(p, out, StandardCopyOption.REPLACE_EXISTING);
            }
        }
    }

    private static Set<UUID> copyIds(Set<UUID> ids) {
        return ids == null ? new HashSet<>() : new HashSet<>(ids);
    }

}
