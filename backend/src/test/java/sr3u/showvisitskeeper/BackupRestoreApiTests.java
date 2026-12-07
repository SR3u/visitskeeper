package sr3u.showvisitskeeper;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import sr3u.showvisitskeeper.repo.repositories.ImageRepository;
import sr3u.showvisitskeeper.repo.repositories.PersonRepository;
import sr3u.showvisitskeeper.service.BackupService;
import sr3u.showvisitskeeper.service.ImageStorageService;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.zip.ZipEntry;
import java.util.zip.ZipFile;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = {
        "app.images.migration.initial-delay-ms=600000",
        "app.images.migration.fixed-delay-ms=600000",
})
@AutoConfigureMockMvc
class BackupRestoreApiTests {

    @Autowired
    MockMvc mockMvc;

    @Autowired
    BackupService backupService;

    @Autowired
    ImageStorageService imageStorageService;

    @Autowired
    PersonRepository personRepository;

    @Autowired
    ImageRepository imageRepository;

    @TempDir
    Path tempDir;

    private String adminToken;
    private Path imagesDir;
    private Path backupsDir;

    @BeforeEach
    void setUp() throws Exception {
        imagesDir = tempDir.resolve("images");
        backupsDir = tempDir.resolve("backups");
        Files.createDirectories(imagesDir);
        ReflectionTestUtils.setField(imageStorageService, "storageDir", imagesDir.toString());
        ReflectionTestUtils.setField(backupService, "backupsStorageDir", backupsDir.toString());
        imageStorageService.init();
        adminToken = login("admin", "admin");
    }

    // ------------------------------------------------------------------
    // Доступ
    // ------------------------------------------------------------------

    @Test
    void backupEndpointsAreAdminOnly() throws Exception {
        String readToken = createUserAndLogin("backup-read", "pass", "READ");
        String writeToken = createUserAndLogin("backup-write", "pass", "WRITE");

        for (String token : List.of(readToken, writeToken)) {
            mockMvc.perform(post("/admin/backups").header("Authorization", "Bearer " + token))
                    .andExpect(status().isForbidden());
            mockMvc.perform(get("/admin/backups").header("Authorization", "Bearer " + token))
                    .andExpect(status().isForbidden());
            mockMvc.perform(get("/admin/backups/download").param("name", "x.zip").header("Authorization", "Bearer " + token))
                    .andExpect(status().isForbidden());
            mockMvc.perform(post("/admin/backups/restore").param("name", "x.zip").header("Authorization", "Bearer " + token))
                    .andExpect(status().isForbidden());
            mockMvc.perform(multipart("/admin/backups/upload").file(new MockMultipartFile("file", "x.zip", "application/zip", new byte[]{1}))
                            .header("Authorization", "Bearer " + token))
                    .andExpect(status().isForbidden());
        }

        // без токена
        mockMvc.perform(post("/admin/backups")).andExpect(status().isUnauthorized());
        mockMvc.perform(get("/admin/backups")).andExpect(status().isUnauthorized());
    }

    // ------------------------------------------------------------------
    // Создание / формат
    // ------------------------------------------------------------------

    @Test
    void createBackupProducesZipWithImagesAndData() throws Exception {
        // сущность
        String personId = createPerson("backup-person");
        // картинка
        byte[] png = pngBytes();
        UUID imageId = imageStorageService.store(png, "photo.png", "image/png");

        MvcResult result = mockMvc.perform(post("/admin/backups").header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").exists())
                .andReturn();

        String name = com.jayway.jsonpath.JsonPath.read(result.getResponse().getContentAsString(), "$.name");
        assertThat(name).endsWith(".zip");
        assertThat(backupsDir.resolve(name)).exists();

        // список
        mockMvc.perform(get("/admin/backups").header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.name=='" + name + "')]").exists());

        // скачивание
        MvcResult download = mockMvc.perform(get("/admin/backups/download").param("name", name)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith("application/zip"))
                .andReturn();
        assertThat(download.getResponse().getContentAsByteArray()).isNotEmpty();

        // структура ZIP
        try (ZipFile zip = new ZipFile(backupsDir.resolve(name).toFile())) {
            List<String> entries = new ArrayList<>();
            var it = zip.entries();
            while (it.hasMoreElements()) {
                ZipEntry e = it.nextElement();
                entries.add(e.getName());
            }
            assertThat(entries).contains("images/", "data/");
            assertThat(entries).anyMatch(n -> n.startsWith("images/") && !n.endsWith("/"));
            assertThat(entries).contains(
                    "data/persons.json",
                    "data/compositions.json",
                    "data/composition_types.json",
                    "data/productions.json",
                    "data/venues.json",
                    "data/visits.json",
                    "data/images.json",
                    "data/users.json");
            // images содержит копию папки картинок
            String imageFileName = imageStorageService.findImageFile(imageId).getFileName().toString();
            assertThat(entries).contains("images/" + imageFileName);

            // data/persons.json — массив; вложенные сущности — id
            byte[] json = readEntry(zip, "data/persons.json");
            ObjectMapper mapper = new ObjectMapper();
            JsonNode array = mapper.readTree(json);
            assertThat(array.isArray()).isTrue();
            JsonNode person = null;
            for (JsonNode node : array) {
                if (personId.equals(node.path("id").asText())) {
                    person = node;
                    break;
                }
            }
            assertThat(person).isNotNull();
            assertThat(person.path("shortName").asText()).isEqualTo("backup-person");
            assertThat(person.has("composer")).isFalse();

            JsonNode imagesJson = mapper.readTree(readEntry(zip, "data/images.json"));
            assertThat(imagesJson.isArray()).isTrue();
            boolean foundImage = false;
            for (JsonNode node : imagesJson) {
                if (imageId.toString().equals(node.path("id").asText())) {
                    foundImage = true;
                }
            }
            assertThat(foundImage).isTrue();

            // каждый data/*.json — массив
            for (String dataFile : BackupService.DATA_FILES) {
                byte[] bytes = readEntry(zip, "data/" + dataFile);
                if (bytes == null) continue;
                assertThat(mapper.readTree(new String(bytes, StandardCharsets.UTF_8)).isArray())
                        .as(dataFile).isTrue();
            }
        }
    }

    // ------------------------------------------------------------------
    // Восстановление
    // ------------------------------------------------------------------

    @Test
    void createdBackupFileIsReadWriteForAllOnPosix() throws Exception {
        java.nio.file.attribute.PosixFileAttributeView posix =
                Files.getFileAttributeView(backupsDir, java.nio.file.attribute.PosixFileAttributeView.class);
        if (posix == null) {
            return; // Windows: POSIX permissions недоступны; проверяется ACL-ветка
        }

        String backupName = createBackup();
        var permissions = Files.getPosixFilePermissions(backupsDir.resolve(backupName));
        assertThat(permissions).containsExactlyInAnyOrder(
                java.nio.file.attribute.PosixFilePermission.OWNER_READ,
                java.nio.file.attribute.PosixFilePermission.OWNER_WRITE,
                java.nio.file.attribute.PosixFilePermission.GROUP_READ,
                java.nio.file.attribute.PosixFilePermission.GROUP_WRITE,
                java.nio.file.attribute.PosixFilePermission.OTHERS_READ,
                java.nio.file.attribute.PosixFilePermission.OTHERS_WRITE);
    }

    @Test
    void restoreBackupReplacesDataAndImages() throws Exception {
        String originalPersonId = createPerson("original-person");
        byte[] png = pngBytes();
        UUID imageId = imageStorageService.store(png, "photo.png", "image/png");
        Path imageFile = imageStorageService.findImageFile(imageId);
        String imageFileName = imageFile.getFileName().toString();

        String backupName = createBackup();

        // мутации после бэкапа
        String extraPersonId = createPerson("extra-person");
        Files.deleteIfExists(imageFile);
        Files.write(imageFile, new byte[]{1, 2, 3}); // повредить картинку
        Files.deleteIfExists(imageFile);

        // восстановление
        mockMvc.perform(post("/admin/backups/restore").param("name", backupName).header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.restored").value(true));

        // original восстановлен
        mockMvc.perform(get("/item/person").param("id", originalPersonId).header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.shortName").value("original-person"));
        // extra удалён
        mockMvc.perform(get("/item/person").param("id", extraPersonId).header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isNotFound());
        // картинка восстановлена
        Path restoredImage = imagesDir.resolve(imageFileName);
        assertThat(restoredImage).exists();
        assertThat(Files.readAllBytes(restoredImage)).isEqualTo(png);
        // в БД запись о картинке есть
        assertThat(imageRepositoryHas(imageId)).isTrue();
    }

    @Test
    void deleteBackupRemovesSelectedBackup() throws Exception {
        String backupName = createBackup();
        Path backupPath = backupsDir.resolve(backupName);
        assertThat(backupPath).exists();

        mockMvc.perform(delete("/admin/backups").param("name", backupName).header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isNoContent());

        assertThat(backupPath).doesNotExist();
        mockMvc.perform(get("/admin/backups").header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.name=='" + backupName + "')]").doesNotExist());
    }

    @Test
    void deleteBackupRejectsUnknownAndInvalidNames() throws Exception {
        mockMvc.perform(delete("/admin/backups").param("name", "nope.zip").header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isNotFound());
        mockMvc.perform(delete("/admin/backups").param("name", "../x.zip").header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isBadRequest());
    }

    @Test
    void deleteBackupIsAdminOnly() throws Exception {
        String readToken = createUserAndLogin("backup-delete-read", "pass", "READ");
        String writeToken = createUserAndLogin("backup-delete-write", "pass", "WRITE");
        String backupName = createBackup();

        mockMvc.perform(delete("/admin/backups").param("name", backupName).header("Authorization", "Bearer " + readToken))
                .andExpect(status().isForbidden());
        mockMvc.perform(delete("/admin/backups").param("name", backupName).header("Authorization", "Bearer " + writeToken))
                .andExpect(status().isForbidden());
        mockMvc.perform(delete("/admin/backups").param("name", backupName))
                .andExpect(status().isUnauthorized());
        assertThat(backupsDir.resolve(backupName)).exists();
    }

    @Test
    void uploadBackupAddsZipWithoutRestoring() throws Exception {
        // создаём бэкап, читаем его байты, удаляем из папки, загружаем заново
        String backupName = createBackup();
        byte[] zipBytes = Files.readAllBytes(backupsDir.resolve(backupName));
        Files.deleteIfExists(backupsDir.resolve(backupName));
        // мутация, чтобы проверить, что загрузка не восстанавливает
        String extraPersonId = createPerson("still-here");

        MockMultipartFile multipartFile = new MockMultipartFile("file", "my-backup.zip", "application/zip", zipBytes);
        MvcResult uploaded = mockMvc.perform(multipart("/admin/backups/upload").file(multipartFile).header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andReturn();
        String uploadedName = com.jayway.jsonpath.JsonPath.read(uploaded.getResponse().getContentAsString(), "$.name");
        assertThat(backupsDir.resolve(uploadedName)).exists();

        // данные не восстановлены
        mockMvc.perform(get("/item/person").param("id", extraPersonId).header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk());
    }

    @Test
    void restoreRejectsInvalidArchiveWithoutWipingData() throws Exception {
        String personId = createPerson("safe-person");
        Files.createDirectories(backupsDir);
        Path invalid = backupsDir.resolve("invalid.zip");
        try (java.util.zip.ZipOutputStream zos = new java.util.zip.ZipOutputStream(Files.newOutputStream(invalid))) {
            zos.putNextEntry(new ZipEntry("data/"));
            zos.closeEntry();
            zos.putNextEntry(new ZipEntry("images/"));
            zos.closeEntry();
            zos.putNextEntry(new ZipEntry("data/persons.json"));
            zos.write("{}".getBytes(StandardCharsets.UTF_8));
            zos.closeEntry();
        }

        mockMvc.perform(post("/admin/backups/restore").param("name", "invalid.zip").header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isBadRequest());

        // данные не уничтожены
        mockMvc.perform(get("/item/person").param("id", personId).header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk());
    }

    @Test
    void restoreRejectsIncompleteArchiveWithoutWipingData() throws Exception {
        String personId = createPerson("safe-incomplete-person");
        Files.createDirectories(backupsDir);
        Path incomplete = backupsDir.resolve("incomplete.zip");
        try (java.util.zip.ZipOutputStream zos = new java.util.zip.ZipOutputStream(Files.newOutputStream(incomplete))) {
            zos.putNextEntry(new ZipEntry("data/"));
            zos.closeEntry();
            zos.putNextEntry(new ZipEntry("images/"));
            zos.closeEntry();
            zos.putNextEntry(new ZipEntry("data/persons.json"));
            zos.write("[]".getBytes(StandardCharsets.UTF_8));
            zos.closeEntry();
        }

        mockMvc.perform(post("/admin/backups/restore").param("name", "incomplete.zip").header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isBadRequest());

        mockMvc.perform(get("/item/person").param("id", personId).header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk());
    }

    @Test
    void restoreRejectsUnknownAndInvalidNames() throws Exception {
        mockMvc.perform(post("/admin/backups/restore").param("name", "nope.zip").header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isNotFound());
        mockMvc.perform(post("/admin/backups/restore").param("name", "../secret.zip").header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isBadRequest());
        mockMvc.perform(post("/admin/backups/restore").param("name", "a/b.zip").header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isBadRequest());
        mockMvc.perform(get("/admin/backups/download").param("name", "../x.zip").header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isBadRequest());
    }

    @Test
    void restoreReadsNestedEntitiesAsIds() throws Exception {
        // произведение + постановка + визит с вложенными ссылками
        String composerId = createPerson("composer");
        String directorId = createPerson("director");
        String typeId = createCompositionType("opera");
        String venueId = createVenue("venue");
        // composition
        MvcResult composition = mockMvc.perform(post("/item/composition")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"symphony\",\"fullName\":null,\"typeId\":\"" + typeId + "\",\"composerIds\":[\"" + composerId + "\"],\"avatarUrl\":null}"))
                .andExpect(status().isCreated())
                .andReturn();
        String compositionId = com.jayway.jsonpath.JsonPath.read(composition.getResponse().getContentAsString(), "$.id");
        // production
        MvcResult production = mockMvc.perform(post("/item/production")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"compositionId\":\"" + compositionId + "\",\"directorIds\":[\"" + directorId + "\"],\"notes\":null,\"avatarUrl\":null}"))
                .andExpect(status().isCreated())
                .andReturn();
        String productionId = com.jayway.jsonpath.JsonPath.read(production.getResponse().getContentAsString(), "$.id");
        // visit
        mockMvc.perform(post("/item/visit")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"date\":\"2026-12-07\",\"venueId\":\"" + venueId + "\",\"conductorId\":\"" + composerId + "\",\"productionIds\":[\"" + productionId + "\"],\"attendeeIds\":[\"" + directorId + "\"],\"artistIds\":[],\"ticketPrice\":100.5,\"notes\":\"x\"}"))
                .andExpect(status().isCreated());

        String backupName = createBackup();

        try (ZipFile zip = new ZipFile(backupsDir.resolve(backupName).toFile())) {
            ObjectMapper mapper = new ObjectMapper();
            JsonNode compositions = mapper.readTree(readEntry(zip, "data/compositions.json"));
            JsonNode comp = findById(compositions, compositionId);
            assertThat(comp).isNotNull();
            assertThat(comp.path("composerIds").get(0).asText()).isEqualTo(composerId);
            assertThat(comp.path("typeId").asText()).isEqualTo(typeId);

            JsonNode productions = mapper.readTree(readEntry(zip, "data/productions.json"));
            JsonNode prod = findById(productions, productionId);
            assertThat(prod).isNotNull();
            assertThat(prod.path("compositionId").asText()).isEqualTo(compositionId);
            assertThat(prod.path("directorIds").get(0).asText()).isEqualTo(directorId);

            JsonNode visits = mapper.readTree(readEntry(zip, "data/visits.json"));
            JsonNode visit = null;
            for (JsonNode v : visits) {
                if (v.path("productionIds").toString().contains(productionId)) visit = v;
            }
            assertThat(visit).isNotNull();
            assertThat(visit.path("venueId").asText()).isEqualTo(venueId);
            assertThat(visit.path("conductorId").asText()).isEqualTo(composerId);
        }

        // восстановление
        // сначала ломаем
        mockMvc.perform(delete("/item/person").param("id", directorId).header("Authorization", "Bearer " + adminToken));
        mockMvc.perform(post("/admin/backups/restore").param("name", backupName).header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk());
        mockMvc.perform(get("/item/production").param("id", productionId).header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.directorIds[0]").value(directorId));
    }

    // ------------------------------------------------------------------
    // helpers
    // ------------------------------------------------------------------

    private static JsonNode findById(JsonNode array, String id) {
        for (JsonNode node : array) {
            if (id.equals(node.path("id").asText())) return node;
        }
        return null;
    }

    private boolean imageRepositoryHas(UUID id) {
        return imageRepository.findById(id).isPresent();
    }

    private static byte[] readEntry(ZipFile zip, String name) throws Exception {
        ZipEntry entry = zip.getEntry(name);
        if (entry == null) return null;
        try (InputStream in = zip.getInputStream(entry)) {
            return in.readAllBytes();
        }
    }

    private String createBackup() throws Exception {
        MvcResult result = mockMvc.perform(post("/admin/backups").header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isCreated())
                .andReturn();
        return com.jayway.jsonpath.JsonPath.read(result.getResponse().getContentAsString(), "$.name");
    }

    private String createPerson(String shortName) throws Exception {
        MvcResult result = mockMvc.perform(post("/item/person")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"type\":\"OTHER\",\"shortName\":\"" + shortName + "\",\"fullName\":null,\"avatarUrl\":null}"))
                .andExpect(status().isCreated())
                .andReturn();
        return com.jayway.jsonpath.JsonPath.read(result.getResponse().getContentAsString(), "$.id");
    }

    private String createCompositionType(String value) throws Exception {
        MvcResult result = mockMvc.perform(post("/item/composition_type")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"value\":\"" + value + "\",\"shortName\":\"" + value + "\",\"avatarUrl\":null}"))
                .andExpect(status().isCreated())
                .andReturn();
        return com.jayway.jsonpath.JsonPath.read(result.getResponse().getContentAsString(), "$.id");
    }

    private String createVenue(String shortName) throws Exception {
        MvcResult result = mockMvc.perform(post("/item/venue")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"shortName\":\"" + shortName + "\",\"fullName\":null,\"avatarUrl\":null}"))
                .andExpect(status().isCreated())
                .andReturn();
        return com.jayway.jsonpath.JsonPath.read(result.getResponse().getContentAsString(), "$.id");
    }

    private static byte[] pngBytes() throws Exception {
        BufferedImage image = new BufferedImage(4, 4, BufferedImage.TYPE_INT_RGB);
        image.setRGB(0, 0, 0xFF0000);
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        ImageIO.write(image, "png", out);
        return out.toByteArray();
    }

    private String login(String username, String password) throws Exception {
        MvcResult result = mockMvc.perform(post("/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"" + username + "\",\"password\":\"" + password + "\"}"))
                .andExpect(status().isOk())
                .andReturn();
        return com.jayway.jsonpath.JsonPath.read(result.getResponse().getContentAsString(), "$.token");
    }

    private String createUserAndLogin(String username, String password, String role) throws Exception {
        mockMvc.perform(post("/auth/users").header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"" + username + "\",\"password\":\"" + password + "\",\"role\":\"" + role + "\"}"))
                .andExpect(status().isCreated());
        return login(username, password);
    }
}
