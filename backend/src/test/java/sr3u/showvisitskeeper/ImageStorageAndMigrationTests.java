package sr3u.showvisitskeeper;

import com.sun.net.httpserver.HttpServer;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.test.web.servlet.MockMvc;
import sr3u.showvisitskeeper.entities.PersonEntity;
import sr3u.showvisitskeeper.repo.repositories.ImageRepository;
import sr3u.showvisitskeeper.repo.repositories.PersonRepository;
import sr3u.showvisitskeeper.service.ImageMigrationService;
import sr3u.showvisitskeeper.service.ImageStorageService;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = {
        "app.images.migration.initial-delay-ms=600000",
        "app.images.migration.fixed-delay-ms=600000",
})
@AutoConfigureMockMvc
class ImageStorageAndMigrationTests {

    @Autowired
    MockMvc mockMvc;

    @Autowired
    ImageStorageService imageStorageService;

    @Autowired
    ImageRepository imageRepository;

    @Autowired
    PersonRepository personRepository;

    @Autowired
    ImageMigrationService imageMigrationService;

    @TempDir
    Path tempDir;

    @BeforeEach
    void setUp() {
        imageRepository.deleteAll();
        personRepository.deleteAll();
        ReflectionTestUtils.setField(imageStorageService, "storageDir", tempDir.resolve("images").toString());
        imageStorageService.init();
    }

    private static byte[] pngBytes() throws Exception {
        BufferedImage image = new BufferedImage(4, 4, BufferedImage.TYPE_INT_RGB);
        image.setRGB(0, 0, 0xFF0000);
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        ImageIO.write(image, "png", out);
        return out.toByteArray();
    }

    @Test
    void storeWritesFileAndRowAndServesImage() throws Exception {
        byte[] png = pngBytes();
        UUID id = imageStorageService.store(png, "photo.png", "image/png");

        Path file = imageStorageService.findImageFile(id);
        assertThat(file).isNotNull();
        assertThat(file).exists();
        assertThat(file.toAbsolutePath().toString()).startsWith(tempDir.toAbsolutePath().toString());
        assertThat(Files.readAllBytes(file)).isEqualTo(png);
        assertThat(imageRepository.findById(id)).isPresent();

        mockMvc.perform(get("/images/{id}", id))
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith("image/png"))
                .andExpect(content().bytes(png));
    }

    @Test
    void placeholdersSavedLocallyAndServed() throws Exception {
        imageStorageService.ensurePlaceholderImages();

        UUID id = ImageStorageService.PLACEHOLDER_IMAGE_ID;
        assertThat(imageRepository.findById(id)).isPresent();
        Path file = imageStorageService.findImageFile(id);
        assertThat(file).exists();
        assertThat(file.getFileName().toString()).isEqualTo(ImageStorageService.PLACEHOLDER_FILE_NAME);
        assertThat(file.toAbsolutePath().toString()).startsWith(tempDir.toAbsolutePath().toString());

        mockMvc.perform(get("/images/{id}", id))
                .andExpect(status().isOk());
    }

    @Test
    void placeholdersServedByHumanReadableId() throws Exception {
        imageStorageService.ensurePlaceholderImages();

        mockMvc.perform(get("/images/{id}", ImageStorageService.PLACEHOLDER_IMAGE_KEY))
                .andExpect(status().isOk());
        mockMvc.perform(get("/images/{id}", ImageStorageService.PERSON_PLACEHOLDER_IMAGE_KEY))
                .andExpect(status().isOk());
        mockMvc.perform(get("/images/{id}", ImageStorageService.PLACEHOLDER_FILE_NAME))
                .andExpect(status().isOk());
        mockMvc.perform(get("/images/{id}", ImageStorageService.PERSON_PLACEHOLDER_FILE_NAME))
                .andExpect(status().isOk());
    }

    @Test
    void imagesServedByFileNameInImagesFolder() throws Exception {
        byte[] png = pngBytes();
        UUID id = imageStorageService.store(png, "photo.png", "image/png");
        Path file = imageStorageService.findImageFile(id);
        assertThat(file).isNotNull();
        String fileName = file.getFileName().toString();

        mockMvc.perform(get("/images/{id}", fileName))
                .andExpect(status().isOk())
                .andExpect(content().bytes(png));

        int dot = fileName.lastIndexOf('.');
        String fileNameWithoutExtension = dot > 0 ? fileName.substring(0, dot) : fileName;
        mockMvc.perform(get("/images/{id}", fileNameWithoutExtension))
                .andExpect(status().isOk())
                .andExpect(content().bytes(png));
    }

    @Test
    void migrationDownloadsExternalUrlAndSavesLocally() throws Exception {
        byte[] png = pngBytes();
        HttpServer server = HttpServer.create(new InetSocketAddress(InetAddress.getLoopbackAddress(), 0), 0);
        server.createContext("/photo.png", exchange -> {
            exchange.getResponseHeaders().add("Content-Type", "image/png");
            exchange.sendResponseHeaders(200, png.length);
            exchange.getResponseBody().write(png);
            exchange.close();
        });
        server.start();
        try {
            String url = "http://" + server.getAddress().getHostString() + ":" + server.getAddress().getPort() + "/photo.png";
            PersonEntity person = PersonEntity.builder()
                    .type(PersonEntity.Type.OTHER)
                    .shortName("pic")
                    .avatarUrl(url)
                    .build();
            person = personRepository.save(person);

            int migrated = imageMigrationService.migrateExistingImages();

            assertThat(migrated).isGreaterThanOrEqualTo(1);
            PersonEntity updated = personRepository.findById(person.getId()).orElseThrow();
            assertThat(updated.getAvatarUrl()).startsWith(ImageStorageService.URL_PREFIX);
            String served = updated.getAvatarUrl();
            UUID imageId = UUID.fromString(served.substring(ImageStorageService.URL_PREFIX.length()));
            Path file = imageStorageService.findImageFile(imageId);
            assertThat(file).exists();
            assertThat(Files.readAllBytes(file)).isEqualTo(png);
            // внешний url не сохраняется
            assertThat(updated.getAvatarUrl()).doesNotContain("http://");
            assertThat(updated.getAvatarUrl()).doesNotContain("https://");
        } finally {
            server.stop(0);
        }
    }

    @Test
    void migrationSkipsBlankAndLocalValues() {
        PersonEntity blank = personRepository.save(PersonEntity.builder().type(PersonEntity.Type.OTHER).shortName("a").avatarUrl(" ").build());
        PersonEntity local = personRepository.save(PersonEntity.builder().type(PersonEntity.Type.OTHER).shortName("b").avatarUrl("/images/" + UUID.randomUUID()).build());

        imageMigrationService.migrateExistingImages();

        assertThat(personRepository.findById(blank.getId()).orElseThrow().getAvatarUrl()).isEqualTo(" ");
        assertThat(personRepository.findById(local.getId()).orElseThrow().getAvatarUrl()).startsWith(ImageStorageService.URL_PREFIX);
    }

    @Test
    void uploadEndpointStoresFile() throws Exception {
        byte[] png = pngBytes();
        // multipart upload через MockMvc
        org.springframework.mock.web.MockMultipartFile multipartFile =
                new org.springframework.mock.web.MockMultipartFile("file", "a.png", "image/png", png);
        // endpoint требует аутентификации и роль WRITE/ADMIN
        String body = mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart("/images/upload").file(multipartFile)
                        .header("Authorization", "Bearer " + adminToken()))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);
        assertThat(body).contains("\"id\"");
        assertThat(body).contains("\"url\"");
    }

    @Test
    void uploadEndpointRequiresWriteRole() throws Exception {
        byte[] png = pngBytes();
        org.springframework.mock.web.MockMultipartFile multipartFile =
                new org.springframework.mock.web.MockMultipartFile("file", "a.png", "image/png", png);
        // без токена
        mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart("/images/upload").file(multipartFile))
                .andExpect(status().isUnauthorized());
    }

    private String adminToken() throws Exception {
        org.springframework.test.web.servlet.MvcResult result = mockMvc.perform(
                        org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post("/auth/login")
                                .contentType(org.springframework.http.MediaType.APPLICATION_JSON)
                                .content("{\"username\":\"admin\",\"password\":\"admin\"}"))
                .andExpect(status().isOk())
                .andReturn();
        return com.jayway.jsonpath.JsonPath.read(result.getResponse().getContentAsString(), "$.token");
    }
}
