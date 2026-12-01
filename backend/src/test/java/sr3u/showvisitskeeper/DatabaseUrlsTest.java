package sr3u.showvisitskeeper;

import org.junit.jupiter.api.Test;
import sr3u.showvisitskeeper.util.DatabaseUrls;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class DatabaseUrlsTest {

    @Test
    void detectsInMemoryDatabases() {
        assertTrue(DatabaseUrls.isInMemory("jdbc:h2:mem:testdb"));
        assertTrue(DatabaseUrls.isInMemory("JDBC:H2:MEM:test"));
    }

    @Test
    void treatsPersistentDatabasesAsPersistent() {
        assertFalse(DatabaseUrls.isInMemory("jdbc:postgresql://localhost:5432/visits"));
        assertFalse(DatabaseUrls.isInMemory("jdbc:h2:file:./data/visits"));
        assertFalse(DatabaseUrls.isInMemory(null));
    }

    @Test
    void kindDoesNotExposeCredentials() {
        assertEquals("PostgreSQL", DatabaseUrls.kind("jdbc:postgresql://user:secret@db:5432/visits"));
        assertEquals("unknown", DatabaseUrls.kind(null));
    }
}
