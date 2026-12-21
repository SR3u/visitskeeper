package sr3u.showvisitskeeper;

import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.nio.charset.StandardCharsets;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Исключение сущности из результатов поиска на стороне сервера (параметр excludeId).
 */
@SpringBootTest
@AutoConfigureMockMvc
@DirtiesContext(classMode = DirtiesContext.ClassMode.BEFORE_CLASS)
class SearchExcludeIdApiTests {

    private static final String TOKEN = "ExcludeIdToken";

    @Autowired
    MockMvc mockMvc;

    private String adminToken;

    @BeforeEach
    void login() throws Exception {
        MvcResult result = mockMvc.perform(post("/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"admin\",\"password\":\"admin\"}"))
                .andExpect(status().isOk())
                .andReturn();
        adminToken = JsonPath.read(result.getResponse().getContentAsString(StandardCharsets.UTF_8), "$.token");
    }

    private String createComposition(String name) throws Exception {
        String body = "{\"name\":\"" + name + "\",\"fullName\":\"" + name
                + "\",\"typeId\":null,\"composerIds\":[],\"avatarUrl\":null}";
        MvcResult r = mockMvc.perform(post("/item/composition")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body.getBytes(StandardCharsets.UTF_8)))
                .andExpect(status().isCreated())
                .andReturn();
        return JsonPath.read(r.getResponse().getContentAsString(StandardCharsets.UTF_8), "$.id");
    }

    private String search(String excludeId, boolean paged) throws Exception {
        var request = get("/search/json")
                .header("Authorization", "Bearer " + adminToken)
                .param("s", TOKEN.toLowerCase())
                .param("item_types_order", "COMPOSITION");
        if (paged) {
            request.param("page", "0").param("pageSize", "10");
        } else {
            request.param("skip", "0").param("limit", "50");
        }
        if (excludeId != null) {
            request.param("excludeId", excludeId);
        }
        return mockMvc.perform(request)
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);
    }

    private static List<String> ids(String body) {
        return JsonPath.read(body, "$.content[*].id");
    }

    @Test
    void excludesEntityBeforePaginationInPagedMode() throws Exception {
        String excluded = createComposition(TOKEN + "Alpha");
        String kept = createComposition(TOKEN + "Beta");

        String all = search(null, true);
        assertTrue(ids(all).contains(excluded));
        assertTrue(ids(all).contains(kept));
        int allItems = JsonPath.read(all, "$.pages.items");

        String filtered = search(excluded, true);
        assertFalse(ids(filtered).contains(excluded), "Исключённая сущность не должна попадать в content");
        assertTrue(ids(filtered).contains(kept));
        assertEquals(allItems - 1, (int) JsonPath.read(filtered, "$.pages.items"),
                "Исключённая сущность не должна учитываться в pages.items");
    }

    @Test
    void excludesEntityInStreamMode() throws Exception {
        String excluded = createComposition(TOKEN + "Gamma");
        String kept = createComposition(TOKEN + "Delta");

        String filtered = search(excluded, false);
        assertFalse(ids(filtered).contains(excluded));
        assertTrue(ids(filtered).contains(kept));
    }

    @Test
    void withoutExcludeIdReturnsAllMatches() throws Exception {
        String id = createComposition(TOKEN + "Epsilon");

        assertTrue(ids(search(null, true)).contains(id));
        assertTrue(ids(search(null, false)).contains(id));
    }
}
