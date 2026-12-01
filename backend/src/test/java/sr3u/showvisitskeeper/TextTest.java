package sr3u.showvisitskeeper;

import org.junit.jupiter.api.Test;
import sr3u.showvisitskeeper.util.Text;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

class TextTest {

    @Test
    void nullStaysNull() {
        assertNull(Text.nullIfBlank(null));
    }

    @Test
    void emptyStringBecomesNull() {
        assertNull(Text.nullIfBlank(""));
    }

    @Test
    void blankStringBecomesNull() {
        assertNull(Text.nullIfBlank("   \t\n"));
    }

    @Test
    void nonBlankStringIsKept() {
        assertEquals("Иван", Text.nullIfBlank("Иван"));
    }
}
