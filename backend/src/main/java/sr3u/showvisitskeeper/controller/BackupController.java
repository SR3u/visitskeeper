package sr3u.showvisitskeeper.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import sr3u.showvisitskeeper.exceptions.BadRequestException;
import sr3u.showvisitskeeper.exceptions.ForbiddenException;
import sr3u.showvisitskeeper.service.BackupService;
import sr3u.showvisitskeeper.service.CurrentUser;
import sr3u.showvisitskeeper.service.CurrentUserContext;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;

/**
 * Резервное копирование и восстановление. Все endpoint'ы — только для роли ADMIN.
 */
@RestController
@RequestMapping("/admin/backups")
@RequiredArgsConstructor
public class BackupController {

    private final BackupService backupService;
    private final CurrentUserContext currentUserContext;

    /** Создать бэкап; возвращает сведения о созданном архиве. */
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public BackupService.BackupInfo createBackup() {
        requireAdmin();
        return backupService.createBackup();
    }

    /** Список существующих бэкапов. */
    @GetMapping
    public List<BackupService.BackupInfo> listBackups() {
        requireAdmin();
        return backupService.listBackups();
    }

    /** Скачать выбранный бэкап (ZIP). */
    @GetMapping("/download")
    public ResponseEntity<Resource> download(@RequestParam(name = "name") String name) throws IOException {
        requireAdmin();
        Path file = backupService.resolveBackup(name);
        if (!Files.isRegularFile(file)) {
            throw new BadRequestException("backup not found");
        }
        Resource resource = new FileSystemResource(file);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType("application/zip"))
                .contentLength(Files.size(file))
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        ContentDisposition.attachment().filename(file.getFileName().toString()).build().toString())
                .body(resource);
    }

    /** Загрузить бэкап (ZIP); без восстановления. */
    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public BackupService.BackupInfo upload(@RequestParam("file") MultipartFile file) {
        requireAdmin();
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("file is empty");
        }
        return backupService.uploadBackup(file);
    }

    /** Удалить выбранный бэкап. */
    @DeleteMapping
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@RequestParam(name = "name") String name) {
        requireAdmin();
        backupService.deleteBackup(name);
    }

    /** Восстановить из выбранного бэкапа. */
    @PostMapping("/restore")
    public BackupService.RestoreResult restore(@RequestParam(name = "name") String name) {
        requireAdmin();
        return backupService.restoreBackup(name);
    }

    private CurrentUser requireAdmin() {
        CurrentUser current = currentUserContext.require();
        if (!current.isAdmin()) {
            throw new ForbiddenException("ADMIN role required");
        }
        return current;
    }
}
