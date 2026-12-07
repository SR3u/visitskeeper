package sr3u.showvisitskeeper.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.CacheControl;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.MediaTypeFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;
import sr3u.showvisitskeeper.exceptions.ForbiddenException;
import sr3u.showvisitskeeper.service.CurrentUserContext;
import sr3u.showvisitskeeper.service.ImageStorageService;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.UUID;

/**
 * Выдача и загрузка локально сохранённых картинок.
 */
@RestController
@RequiredArgsConstructor
public class ImageController {

    private final ImageStorageService imageStorageService;
    private final CurrentUserContext currentUserContext;

    /**
     * Выдать картинку с указанным id из папки картинок.
     */
    @GetMapping(ImageStorageService.URL_PREFIX + "{id}")
    public ResponseEntity<Resource> image(@PathVariable("id") String id) {
        Path file = imageStorageService.findImageFileByKey(id);
        if (file == null || !Files.isRegularFile(file)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Image not found");
        }
        Resource resource = new FileSystemResource(file);
        MediaType mediaType = MediaTypeFactory.getMediaType(resource).orElse(MediaType.APPLICATION_OCTET_STREAM);
        return ResponseEntity.ok()
                .contentType(mediaType)
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        ContentDisposition.inline().filename(file.getFileName().toString()).build().toString())
                .cacheControl(CacheControl.maxAge(java.time.Duration.ofDays(30)).cachePublic())
                .body(resource);
    }

    /**
     * Загрузить картинку из файла.
     */
    @PostMapping(value = ImageStorageService.URL_PREFIX + "upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ImageResponse upload(@RequestParam("file") MultipartFile file) throws IOException {
        requireWrite();
        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "File is empty");
        }
        UUID id = imageStorageService.store(
                file.getBytes(),
                file.getOriginalFilename(),
                file.getContentType());
        return response(id);
    }

    /**
     * Загрузить картинку по ссылке: скачать и сохранить локально.
     */
    @PostMapping(value = {ImageStorageService.URL_PREFIX + "upload-url", ImageStorageService.URL_PREFIX + "from-url"},
            consumes = MediaType.APPLICATION_JSON_VALUE)
    public ImageResponse uploadUrl(@RequestBody UrlUploadRequest request) {
        requireWrite();
        if (request == null || request.url() == null || request.url().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "URL is empty");
        }
        try {
            UUID id = imageStorageService.storeFromUrl(request.url().trim());
            return response(id);
        } catch (IllegalArgumentException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, e.getMessage(), e);
        } catch (RuntimeException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cannot download image: " + e.getMessage(), e);
        }
    }

    private void requireWrite() {
        if (!currentUserContext.require().canWrite()) {
            throw new ForbiddenException("WRITE or ADMIN role required");
        }
    }

    private ImageResponse response(UUID id) {
        return new ImageResponse(
                id,
                imageStorageService.findImageFile(id) != null ? imageStorageService.findImageFile(id).toString() : null,
                imageStorageService.servedUrl(id));
    }

    public record ImageResponse(UUID id, String path, String url) {
    }

    public record UrlUploadRequest(String url) {
    }
}
