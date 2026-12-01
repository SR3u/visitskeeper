package sr3u.showvisitskeeper.importexport;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.data.jpa.repository.JpaRepository;
import sr3u.showvisitskeeper.entities.ImportEntity;
import sr3u.showvisitskeeper.repo.repositories.ImportRepository;

import javax.sql.DataSource;
import java.nio.file.Files;
import java.nio.file.Path;
import java.sql.Connection;
import java.sql.DatabaseMetaData;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class TestImporterTests {

    @TempDir
    Path tempDir;

    @Test
    void persistentDatabaseWithDataIsNotOverwrittenByStartupXlsImport() throws Exception {
        TestImporter importer = new TestImporter();
        importer.file = tempDir.resolve("theaters.xls").toString();
        importer.drop = true;
        importer.xlsImporter = mock(XlsImporter.class);
        importer.saver = mock(Saver.class);

        ImportRepository importRepository = mock(ImportRepository.class);
        when(importRepository.count()).thenReturn(1L);
        when(importRepository.findByFile(anyString())).thenReturn(Optional.of(ImportEntity.builder()
                .id(UUID.randomUUID())
                .file(importer.file)
                .md5("old-md5")
                .build()));
        importer.importRepository = importRepository;

        JpaRepository<?, ?> repository = importRepository;
        importer.repositories = List.of(repository);
        importer.dataSource = postgresqlDataSource();

        Files.writeString(tempDir.resolve("theaters.xls"), "changed workbook");

        importer.init();

        verify(importer.xlsImporter, never()).read(any());
        verify(importer.saver, never()).save(anyList());
        verify(importRepository, never()).findByFile(anyString());
        verify(importRepository, never()).deleteAll();
        verify(importRepository, never()).deleteByFile(anyString());
        verify(importRepository, never()).saveAndFlush(any(ImportEntity.class));
    }

    private static DataSource postgresqlDataSource() throws Exception {
        DataSource dataSource = mock(DataSource.class);
        Connection connection = mock(Connection.class);
        DatabaseMetaData metadata = mock(DatabaseMetaData.class);
        when(dataSource.getConnection()).thenReturn(connection);
        when(connection.getMetaData()).thenReturn(metadata);
        when(metadata.getURL()).thenReturn("jdbc:postgresql://localhost:5432/visits");
        return dataSource;
    }
}
