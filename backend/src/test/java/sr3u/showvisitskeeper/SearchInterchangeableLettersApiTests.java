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

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Часто взаимозаменяемые на письме буквы (например «ё» и «е») не различаются при поиске.
 * В базе есть записи и с «ё», и с «е»; найти запись можно любым вариантом.
 */
@SpringBootTest
@AutoConfigureMockMvc
@DirtiesContext(classMode = DirtiesContext.ClassMode.BEFORE_CLASS)
class SearchInterchangeableLettersApiTests {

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

    private String createCompositionType(String value, String shortName) throws Exception {
        String body = "{\"value\":\"" + value + "\",\"shortName\":\"" + shortName + "\",\"avatarUrl\":null}";
        MvcResult r = mockMvc.perform(post("/item/composition_type")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body.getBytes(StandardCharsets.UTF_8)))
                .andExpect(status().isCreated())
                .andReturn();
        return com.jayway.jsonpath.JsonPath.read(r.getResponse().getContentAsString(StandardCharsets.UTF_8), "$.id");
    }

    private String createComposition(String name, String typeId) throws Exception {
        String body = "{\"name\":\"" + name + "\",\"fullName\":\"" + name + "\",\"typeId\":\"" + typeId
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
    void yoAndYeAreInterchangeableInStoredValueAndQuery() throws Exception {
        String typeId = createCompositionType("YoType", "YoType");

        // запись с «ё»
        String withYo = createComposition("Ёлочка Зелёная", typeId);
        // запись с «е»
        String withYe = createComposition("Елочка Зеленая", typeId);

        // запись с «ё» находится поиском с «е» и наоборот; регистр не важен
        assertCompositionFound("елочка зеленая", withYo);
        assertCompositionFound("ёлочка зелёная", withYo);
        assertCompositionFound("ЁЛОЧКА ЗЕЛЁНАЯ", withYo);
        assertCompositionFound("елочка зеленая", withYe);
        assertCompositionFound("ёлочка зелёная", withYe);
        // подстрока
        assertCompositionFound("зелен", withYo);
        assertCompositionFound("зелён", withYo);
    }

    @Test
    void productionSearchAlsoTreatsYoAndYeAsInterchangeable() throws Exception {
        String typeId = createCompositionType("ProdYoType", "ProdYoType");
        String compositionId = createComposition("Режиссёр и Ёлка", typeId);
        String body = "{\"compositionId\":\"" + compositionId + "\",\"directorIds\":[],\"notes\":null,\"avatarUrl\":null}";
        mockMvc.perform(post("/item/production")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body.getBytes(StandardCharsets.UTF_8)))
                .andExpect(status().isCreated());

        // «Режиссер» без «ё» и «елка» вместо «ёлка»
        mockMvc.perform(get("/item/production/search")
                        .header("Authorization", "Bearer " + adminToken)
                        .param("page", "0").param("pageSize", "10")
                        .param("s", " режиссер и елка ")
                        .characterEncoding(StandardCharsets.UTF_8.name()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content").isNotEmpty());
    }

    @Test
    void compositionTypeSearchTreatsYoAndYeAsInterchangeable() throws Exception {
        createCompositionType("Отчётность", "Отчётность");
        mockMvc.perform(get("/search/json")
                        .header("Authorization", "Bearer " + adminToken)
                        .param("s", "отчетность")
                        .param("limit", "500")
                        .param("item_types_order", "COMPOSITION_TYPE")
                        .characterEncoding(StandardCharsets.UTF_8.name()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[?(@.type=='COMPOSITION_TYPE' && @.fullName=='Отчётность')]").isNotEmpty());
    }
}
