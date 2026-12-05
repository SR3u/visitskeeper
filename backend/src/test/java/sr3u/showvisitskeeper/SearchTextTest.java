package sr3u.showvisitskeeper;

import org.junit.jupiter.api.Test;
import sr3u.showvisitskeeper.util.SearchText;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * Нормализация поискового текста: trim, нижний регистр, взаимозаменяемые буквы (ё/Ё -> е),
 * формирование SQL LIKE-образца с экранированием.
 */
class SearchTextTest {

    @Test
    void normalizeHandlesNullBlankTrimAndCase() {
        assertEquals("", SearchText.normalize(null));
        assertEquals("", SearchText.normalize(""));
        assertEquals("", SearchText.normalize("   \t "));
        assertEquals("елка", SearchText.normalize("  Елка  "));
        assertEquals("mixedcase", SearchText.normalize("MixedCase"));
    }

    @Test
    void yoAndYeAreInterchangeableInBothCases() {
        assertEquals(SearchText.normalize("елка"), SearchText.normalize("ёлка"));
        assertEquals(SearchText.normalize("Елка"), SearchText.normalize("Ёлка"));
        assertEquals(SearchText.normalize("ЁЛКА"), SearchText.normalize("ЕЛКА"));
        assertEquals(SearchText.normalize("Режиссёр"), SearchText.normalize("Режиссер"));
        assertEquals("зеленая елка", SearchText.normalize("Зелёная ёлка"));
    }

    @Test
    void likePatternWrapsInPercentAndEscapesLikeWildcards() {
        assertEquals("%елка%", SearchText.likePattern("Ёлка"));
        assertEquals("%", SearchText.likePattern(""));
        assertEquals("%", SearchText.likePattern(null));
        // %, _, \ не должны работать как SQL LIKE wildcard -> экранируются
        assertEquals("%\\%%", SearchText.likePattern("%"));
        assertEquals("%\\_%", SearchText.likePattern("_"));
        assertEquals("%\\\\%", SearchText.likePattern("\\"));
        assertEquals("%a\\_b\\%c\\\\d%", SearchText.likePattern("a_b%c\\d"));
        // ё нормализуется перед экранированием
        assertEquals("%е%", SearchText.likePattern("ё"));
    }

    @Test
    void containsIsSymmetricAndNormalized() {
        assertTrue(SearchText.contains("Зелёная ёлка", "зеленая елка"));
        assertTrue(SearchText.contains("Зеленая елка", "ЗЕЛЁНАЯ ЁЛКА"));
        assertTrue(SearchText.contains("Режиссёр", "режиссер"));
        assertTrue(SearchText.contains("anything", ""));      // пустой запрос совпадает
        assertTrue(SearchText.contains("anything", "  "));    // blank запрос совпадает
        assertFalse(SearchText.contains(null, "x"));
        assertFalse(SearchText.contains("елка", "ёжик"));     // разные буквы не смешиваются
    }
}
