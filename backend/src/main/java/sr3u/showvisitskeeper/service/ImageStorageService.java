package sr3u.showvisitskeeper.service;

import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import sr3u.showvisitskeeper.entities.ImageEntity;
import sr3u.showvisitskeeper.repo.repositories.ImageRepository;

import javax.imageio.ImageIO;
import java.awt.Color;
import java.awt.Font;
import java.awt.FontMetrics;
import java.awt.Graphics2D;
import java.awt.RenderingHints;
import java.awt.image.BufferedImage;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.Duration;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;

/**
 * Локальное хранение картинок. Файлы сохраняются в папке, заданной
 * {@code app.images.storage-dir} (по умолчанию {@code /visitskeeper/storage/images}),
 * в базе хранится таблица {@code images}: {@code id} (uuid) + {@code path} (локальный путь).
 */
@Service
@RequiredArgsConstructor
public class ImageStorageService {

    private static final Logger log = LoggerFactory.getLogger(ImageStorageService.class);

    /** Публичный префикс URL, по которому картинки выдаются новым endpoint'ом. */
    public static final String URL_PREFIX = "/images/";

    /** Человекочитаемый id плейсхолдера (общего) в адресе `/images/{id}`. */
    public static final String PLACEHOLDER_IMAGE_KEY = "placeholder";
    /** Человекочитаемый id плейсхолдера (для людей) в адресе `/images/{id}`. */
    public static final String PERSON_PLACEHOLDER_IMAGE_KEY = "placeholder-person";

    /** Зарезервированный UUID записи плейсхолдера (общего) в таблице `images`. */
    public static final UUID PLACEHOLDER_IMAGE_ID = UUID.fromString("00000000-0000-0000-0000-000000000001");
    /** Зарезервированный UUID записи плейсхолдера (для людей) в таблице `images`. */
    public static final UUID PERSON_PLACEHOLDER_IMAGE_ID = UUID.fromString("00000000-0000-0000-0000-000000000002");

    public static final String PLACEHOLDER_FILE_NAME = "placeholder.png";
    public static final String PERSON_PLACEHOLDER_FILE_NAME = "placeholder-person.png";

    public static final String DEFAULT_STORAGE_DIR = "/visitskeeper/storage/images";

    private static final Map<String, String> CONTENT_TYPE_EXTENSIONS = Map.ofEntries(
            Map.entry("image/png", "png"),
            Map.entry("image/jpeg", "jpg"),
            Map.entry("image/jpg", "jpg"),
            Map.entry("image/gif", "gif"),
            Map.entry("image/webp", "webp"),
            Map.entry("image/bmp", "bmp"),
            Map.entry("image/x-ms-bmp", "bmp"),
            Map.entry("image/svg+xml", "svg"),
            Map.entry("image/x-icon", "ico"),
            Map.entry("image/vnd.microsoft.icon", "ico"),
            Map.entry("image/tiff", "tiff")
    );

    private final ImageRepository imageRepository;

    @Value("${app.images.storage-dir:" + DEFAULT_STORAGE_DIR + "}")
    private String storageDir;

    private HttpClient httpClient;

    @PostConstruct
    public void init() {
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(15))
                .followRedirects(HttpClient.Redirect.NORMAL)
                .build();
        try {
            Files.createDirectories(imagesDir());
        } catch (IOException e) {
            log.warn("Cannot create images directory {}", imagesDir(), e);
        }
        ensurePlaceholderImages();
    }

    /** Папка, в которой сохраняются картинки. */
    public Path imagesDir() {
        String dir = (storageDir == null || storageDir.isBlank()) ? DEFAULT_STORAGE_DIR : storageDir;
        return Paths.get(dir).toAbsolutePath().normalize();
    }

    public String getStorageDir() {
        return imagesDir().toString();
    }

    /** URL, по которому выдаётся картинка с указанным id. */
    public String servedUrl(UUID imageId) {
        return URL_PREFIX + imageId;
    }

    /** URL плейсхолдера. */
    public String placeholderUrl() {
        return URL_PREFIX + PLACEHOLDER_IMAGE_KEY;
    }

    public String personPlaceholderUrl() {
        return URL_PREFIX + PERSON_PLACEHOLDER_IMAGE_KEY;
    }

    /**
     * Сохранить байты изображения в папку картинок и создать запись в таблице images.
     */
    public UUID store(byte[] data, String originalFilename, String contentType) {
        if (data == null || data.length == 0) {
            throw new IllegalArgumentException("Image data is empty");
        }
        UUID id = UUID.randomUUID();
        String extension = detectExtension(data, originalFilename, contentType, null);
        Path file = imagesDir().resolve(id + "." + extension).toAbsolutePath().normalize();
        try {
            Files.createDirectories(imagesDir());
            Files.write(file, data);
        } catch (IOException e) {
            throw new UncheckedIOException("Cannot save image file " + file, e);
        }
        ImageEntity entity = ImageEntity.create(id, file.toString());
        imageRepository.save(entity);
        return id;
    }

    /**
     * Скачать картинку по ссылке и сохранить локально; вернуть id картинки.
     */
    public UUID storeFromUrl(String url) {
        byte[] data = download(url);
        return store(data, url, lastContentType);
    }

    // content type последнего скачивания (для определения расширения); потокобезопасность не требуется
    private volatile String lastContentType;

    private byte[] download(String url) {
        if (url == null || url.isBlank()) {
            throw new IllegalArgumentException("URL is empty");
        }
        String trimmed = url.trim();
        URI uri;
        try {
            uri = URI.create(trimmed);
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException("Invalid URL: " + trimmed, e);
        }
        String scheme = uri.getScheme() == null ? "" : uri.getScheme().toLowerCase(Locale.ROOT);
        if (!scheme.equals("http") && !scheme.equals("https")) {
            throw new IllegalArgumentException("Only http/https URLs are supported: " + trimmed);
        }
        HttpClient client = this.httpClient != null ? this.httpClient : HttpClient.newHttpClient();
        HttpRequest request = HttpRequest.newBuilder(uri)
                .timeout(Duration.ofSeconds(60))
                .header("User-Agent", "ShowVisitsKeeper")
                .header("Accept", "image/*,*/*")
                .GET()
                .build();
        HttpResponse<byte[]> response;
        try {
            response = client.send(request, HttpResponse.BodyHandlers.ofByteArray());
        } catch (IOException e) {
            throw new UncheckedIOException("Cannot download image " + trimmed, e);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Interrupted while downloading image " + trimmed, e);
        }
        if (response.statusCode() < 200 || response.statusCode() >= 300) {
            throw new IllegalStateException("Cannot download image " + trimmed + ": HTTP " + response.statusCode());
        }
        byte[] body = response.body();
        if (body == null || body.length == 0) {
            throw new IllegalStateException("Downloaded empty image " + trimmed);
        }
        lastContentType = response.headers().firstValue("Content-Type").orElse(null);
        return body;
    }

    /** Найти локальный файл картинки по id, имени файла или человекочитаемому id плейсхолдера. */
    public Path findImageFileByKey(String key) {
        if (key == null || key.isBlank()) {
            return null;
        }
        String trimmed = key.trim();
        if (PLACEHOLDER_IMAGE_KEY.equals(trimmed)) {
            return findImageFile(PLACEHOLDER_IMAGE_ID);
        }
        if (PERSON_PLACEHOLDER_IMAGE_KEY.equals(trimmed)) {
            return findImageFile(PERSON_PLACEHOLDER_IMAGE_ID);
        }

        // Имя файла в папке images (без подкаталогов и path traversal).
        if (isPlainFileName(trimmed)) {
            Path base = imagesDir();
            Path direct = base.resolve(trimmed).toAbsolutePath().normalize();
            if (direct.startsWith(base) && Files.isRegularFile(direct)) {
                return direct;
            }
            for (ImageEntity entity : imageRepository.findAll()) {
                if (entity.getPath() == null || entity.getPath().isBlank()) {
                    continue;
                }
                Path stored = Paths.get(entity.getPath());
                Path resolved = (stored.isAbsolute() ? stored : base.resolve(stored)).toAbsolutePath().normalize();
                Path fileName = resolved.getFileName();
                if (fileName != null
                        && (fileName.toString().equals(trimmed) || stripExtension(fileName.toString()).equals(trimmed))
                        && Files.isRegularFile(resolved)) {
                    return resolved;
                }
            }

            // Имя файла без расширения: `photo` -> `photo.png` / `photo.jpg` / ...
            Path baseForScan = imagesDir();
            if (Files.isDirectory(baseForScan)) {
                try (java.util.stream.Stream<Path> stream = Files.list(baseForScan)) {
                    Path match = stream
                            .filter(Files::isRegularFile)
                            .filter(path -> {
                                Path fileName = path.getFileName();
                                if (fileName == null) return false;
                                String name = fileName.toString();
                                return name.equals(trimmed) || stripExtension(name).equals(trimmed);
                            })
                            .map(path -> path.toAbsolutePath().normalize())
                            .findFirst()
                            .orElse(null);
                    if (match != null) {
                        return match;
                    }
                } catch (IOException e) {
                    log.warn("Cannot scan images directory {}", baseForScan, e);
                }
            }
        }

        try {
            return findImageFile(UUID.fromString(trimmed));
        } catch (IllegalArgumentException e) {
            return null;
        }
    }

    private static String stripExtension(String fileName) {
        int dot = fileName.lastIndexOf('.');
        return dot > 0 ? fileName.substring(0, dot) : fileName;
    }

    private static boolean isPlainFileName(String value) {
        if (value.isBlank() || value.equals(".") || value.equals("..")) {
            return false;
        }
        if (value.indexOf('/') >= 0 || value.indexOf('\\') >= 0 || value.indexOf(':') >= 0) {
            return false;
        }
        try {
            Path fileName = Paths.get(value).getFileName();
            return fileName != null && fileName.toString().equals(value);
        } catch (RuntimeException e) {
            return false;
        }
    }

    /** Найти локальный файл картинки по id. */
    public Path findImageFile(UUID id) {
        ImageEntity entity = imageRepository.findById(id).orElse(null);
        if (entity == null || entity.getPath() == null || entity.getPath().isBlank()) {
            return null;
        }
        Path stored = Paths.get(entity.getPath());
        Path resolved;
        if (stored.isAbsolute()) {
            resolved = stored.normalize();
        } else {
            resolved = imagesDir().resolve(stored).normalize();
        }
        return resolved;
    }

    /** Создать локальные картинки-плейсхолдеры и записи в таблице images. */
    public synchronized void ensurePlaceholderImages() {
        ensurePlaceholder(PLACEHOLDER_IMAGE_ID, PLACEHOLDER_FILE_NAME, "?");
        ensurePlaceholder(PERSON_PLACEHOLDER_IMAGE_ID, PERSON_PLACEHOLDER_FILE_NAME, "?");
    }

    private void ensurePlaceholder(UUID id, String fileName, String label) {
        try {
            Path dir = imagesDir();
            Files.createDirectories(dir);
            Path file = dir.resolve(fileName).toAbsolutePath().normalize();
            if (!Files.exists(file)) {
                writePlaceholderPng(file, label);
            }
            var existing = imageRepository.findById(id);
            if (existing.isEmpty()) {
                imageRepository.save(ImageEntity.create(id, file.toString()));
            }
        } catch (Exception e) {
            // При параллельном старте/повторе другой экземпляр мог уже вставить placeholder.
            if (imageRepository.findById(id).isPresent()) {
                return;
            }
            log.warn("Cannot create placeholder image {}", fileName, e);
        }
    }

    private static void writePlaceholderPng(Path file, String label) throws IOException {
        int size = 128;
        BufferedImage image = new BufferedImage(size, size, BufferedImage.TYPE_INT_RGB);
        Graphics2D g = image.createGraphics();
        try {
            g.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);
            g.setColor(new Color(242, 242, 242));
            g.fillRect(0, 0, size, size);
            g.setColor(new Color(170, 170, 170));
            g.drawRect(4, 4, size - 9, size - 9);
            g.setColor(new Color(120, 120, 120));
            g.setFont(new Font(Font.SANS_SERIF, Font.BOLD, 72));
            FontMetrics metrics = g.getFontMetrics();
            int x = (size - metrics.stringWidth(label)) / 2;
            int y = (size - metrics.getHeight()) / 2 + metrics.getAscent();
            g.drawString(label, x, y);
        } finally {
            g.dispose();
        }
        ImageIO.write(image, "png", file.toFile());
    }

    private static String detectExtension(byte[] data, String name, String contentType, String fallback) {
        String sniffed = sniffExtension(data);
        if (sniffed != null) {
            return sniffed;
        }
        if (contentType != null) {
            String type = contentType.split(";", 2)[0].trim().toLowerCase(Locale.ROOT);
            String ext = CONTENT_TYPE_EXTENSIONS.get(type);
            if (ext != null) {
                return ext;
            }
        }
        String extFromName = extensionOf(name);
        if (extFromName != null) {
            return extFromName;
        }
        return fallback != null ? fallback : "png";
    }

    private static String sniffExtension(byte[] data) {
        if (data == null || data.length < 4) {
            return null;
        }
        // PNG
        if ((data[0] & 0xFF) == 0x89 && data[1] == 'P' && data[2] == 'N' && data[3] == 'G') {
            return "png";
        }
        // JPEG
        if ((data[0] & 0xFF) == 0xFF && (data[1] & 0xFF) == 0xD8) {
            return "jpg";
        }
        // GIF
        if (data[0] == 'G' && data[1] == 'I' && data[2] == 'F' && data[3] == '8') {
            return "gif";
        }
        // BMP
        if (data[0] == 'B' && data[1] == 'M') {
            return "bmp";
        }
        // WEBP: RIFF....WEBP
        if (data.length >= 12 && data[0] == 'R' && data[1] == 'I' && data[2] == 'F' && data[3] == 'F'
                && data[8] == 'W' && data[9] == 'E' && data[10] == 'B' && data[11] == 'P') {
            return "webp";
        }
        return null;
    }

    private static String extensionOf(String name) {
        if (name == null || name.isBlank()) {
            return null;
        }
        String path = name;
        int query = path.indexOf('?');
        if (query >= 0) {
            path = path.substring(0, query);
        }
        int hash = path.indexOf('#');
        if (hash >= 0) {
            path = path.substring(0, hash);
        }
        int slash = Math.max(path.lastIndexOf('/'), path.lastIndexOf('\\'));
        String fileName = slash >= 0 ? path.substring(slash + 1) : path;
        int dot = fileName.lastIndexOf('.');
        if (dot < 0 || dot == fileName.length() - 1) {
            return null;
        }
        String ext = fileName.substring(dot + 1).toLowerCase(Locale.ROOT);
        if (ext.isBlank() || ext.length() > 8 || !ext.chars().allMatch(c -> c < 128 && (Character.isLetterOrDigit(c)))) {
            return null;
        }
        return ext;
    }
}
