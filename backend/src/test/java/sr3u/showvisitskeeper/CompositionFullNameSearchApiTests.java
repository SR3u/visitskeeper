package sr3u.showvisitskeeper;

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
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Общий поиск произведений: совпадение ищется и в коротком, и в полном названии.
 */
@SpringBootTest
@AutoConfigureMockMvc
@DirtiesContext(classMode = DirtiesContext.ClassMode.BEFORE_CLASS)
class CompositionFullNameSearchApiTests {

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
        adminToken = com.jayway.jsonpath.JsonPath.read(result.getResponse().getContentAsString(StandardCharsets.UTF_8), "$.token");
    }

    private String createCompositionType(String value) throws Exception {
        String body = "{\"value\":\"" + value + "\",\"shortName\":\"" + value + "\",\"avatarUrl\":null}";
        MvcResult r = mockMvc.perform(post("/item/composition_type")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body.getBytes(StandardCharsets.UTF_8)))
                .andExpect(status().isCreated())
                .andReturn();
        return com.jayway.jsonpath.JsonPath.read(r.getResponse().getContentAsString(StandardCharsets.UTF_8), "$.id");
    }

    private String createComposition(String name, String fullName, String typeId) throws Exception {
        String body = "{\"name\":\"" + name + "\",\"fullName\":\"" + fullName + "\",\"typeId\":\"" + typeId
                + "\",\"composerIds\":[],\"avatarUrl\":null}";
        MvcResult r = mockMvc.perform(post("/item/composition")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body.getBytes(StandardCharsets.UTF_8)))
                .andExpect(status().isCreated())
                .andReturn();
        return com.jayway.jsonpath.JsonPath.read(r.getResponse().getContentAsString(StandardCharsets.UTF_8), "$.id");
    }

    private void assertCompositionFound(String query, String id) throws Exception {
        mockMvc.perform(get("/search/json")
                        .header("Authorization", "Bearer " + adminToken)
                        .param("s", query)
                        .param("limit", "500")
                        .param("item_types_order", "COMPOSITION")
                        .characterEncoding(StandardCharsets.UTF_8.name()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[?(@.id=='" + id + "')]").isNotEmpty());
    }

    @Test
    void findsCompositionByFullNameInAnyCaseAndTrimmed() throws Exception {
        String typeId = createCompositionType("FullNameType");
        String id = createComposition("КороткоеИмяАльфа", "Полное Название Произведения Бета", typeId);

        assertCompositionFound("  полное НАЗВАНИЕ произведения БЕТА  ", id);
        assertCompositionFound("ПОЛНОЕ НАЗВАНИЕ ПРОИЗВЕДЕНИЯ БЕТА", id);
        assertCompositionFound("Произведения", id);
    }

    @Test
    void findsCompositionByFullNameWithInterchangeableLetters() throws Exception {
        String typeId = createCompositionType("FullNameYoType");
        String id = createComposition("ShortYo", "Ёлочка Полная", typeId);

        assertCompositionFound("елочка полная", id);
        assertCompositionFound("ЁЛОЧКА ПОЛНАЯ", id);
        assertCompositionFound("лочк", id);
    }

    @Test
    void matchesBothFieldsAndReturnsCompositionOnce() throws Exception {
        String typeId = createCompositionType("BothFieldsType");
        String id = createComposition("ОбщийТерминКороткое", "ОбщийТермин Полное", typeId);

        String body = mockMvc.perform(get("/search/json")
                        .header("Authorization", "Bearer " + adminToken)
                        .param("s", "общийтермин")
                        .param("limit", "500")
                        .param("item_types_order", "COMPOSITION")
                        .characterEncoding(StandardCharsets.UTF_8.name()))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);
        List<Object> matches = com.jayway.jsonpath.JsonPath.read(body, "$.content[?(@.id=='" + id + "')]");
        assertEquals(1, matches.size(), "Произведение, совпадающее по обоим полям, должно вернуться один раз");
    }

    @Test
    void findsFreshlyCreatedCompositionByFullNameWithPagination() throws Exception {
        String typeId = createCompositionType("FreshType");
        for (int i = 0; i < 30; i++) {
            createComposition("МассовоеИмя" + i, "МассовоеПолное" + i, typeId);
        }
        String freshId = createComposition("СвежееИмя", "Уникальное Полное Название Свежее", typeId);

        mockMvc.perform(get("/search/json")
                        .header("Authorization", "Bearer " + adminToken)
                        .param("s", "уникальное полное")
                        .param("page", "0")
                        .param("pageSize", "10")
                        .param("item_types_order", "COMPOSITION")
                        .characterEncoding(StandardCharsets.UTF_8.name()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[?(@.id=='" + freshId + "')]").isNotEmpty());
    }
}
