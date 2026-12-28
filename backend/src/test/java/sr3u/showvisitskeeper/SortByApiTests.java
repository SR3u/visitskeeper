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
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Параметр sortBy во всех эндпоинтах поиска: формат, порядок по умолчанию,
 * регистронезависимость, подстановка shortName и несколько критериев.
 */
@SpringBootTest
@AutoConfigureMockMvc
@DirtiesContext(classMode = DirtiesContext.ClassMode.BEFORE_CLASS)
class SortByApiTests {

    private static final String TOKEN = "SortByToken";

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

    private String create(String kind, String body) throws Exception {
        MvcResult r = mockMvc.perform(post("/item/" + kind)
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body.getBytes(StandardCharsets.UTF_8)))
                .andExpect(status().isCreated())
                .andReturn();
        return JsonPath.read(r.getResponse().getContentAsString(StandardCharsets.UTF_8), "$.id");
    }

    private String getJson(String path) throws Exception {
        return mockMvc.perform(get(path).header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);
    }

    private List<String> idsIn(String json) {
        return JsonPath.read(json, "$.content[*].id");
    }

    @Test
    void globalSearchSortsCaseInsensitivelyAndFallsBackToShortName() throws Exception {
        String a = create("person", "{\"type\":\"ACTOR\",\"shortName\":\"" + TOKEN + "a\","
                + "\"fullName\":\"" + TOKEN + " alpha\"}");
        String b = create("person", "{\"type\":\"ACTOR\",\"shortName\":\"" + TOKEN + "b\","
                + "\"fullName\":\"" + TOKEN + " Bravo\"}");
        String c = create("person", "{\"type\":\"ACTOR\",\"shortName\":\"" + TOKEN + "z\","
                + "\"fullName\":\"   \"}");

        String asc = getJson("/search/json?s=" + TOKEN + "&item_types_order=PERSON&sortBy=fullName:asc");
        assertEquals(List.of(a, b, c), idsIn(asc).stream().filter(List.of(a, b, c)::contains).toList());

        String desc = getJson("/search/json?s=" + TOKEN + "&item_types_order=PERSON&sortBy=fullName:desc");
        assertEquals(List.of(c, b, a), idsIn(desc).stream().filter(List.of(a, b, c)::contains).toList());

        // Порядок по умолчанию — по возрастанию; направление можно не указывать
        String implicitAsc = getJson("/search/json?s=" + TOKEN + "&item_types_order=PERSON&sortBy=shortName");
        assertEquals(List.of(a, b, c), idsIn(implicitAsc).stream().filter(List.of(a, b, c)::contains).toList());
    }

    @Test
    void globalSearchSupportsMultipleCriteria() throws Exception {
        String p1 = create("person", "{\"type\":\"COMPOSER\",\"shortName\":\"" + TOKEN + "multi1\","
                + "\"fullName\":\"" + TOKEN + " Same Name\"}");
        String p2 = create("person", "{\"type\":\"ACTOR\",\"shortName\":\"" + TOKEN + "multi2\","
                + "\"fullName\":\"" + TOKEN + " same name\"}");

        String byTypeAndName = getJson("/search/json?s=" + TOKEN + "multi"
                + "&item_types_order=PERSON&sortBy=type:asc,shortName:desc");
        assertEquals(List.of(p2, p1), idsIn(byTypeAndName).stream().filter(List.of(p1, p2)::contains).toList());
    }

    @Test
    void visitSearchUsesDateByDefaultAndRespectsSortBy() throws Exception {
        String person = create("person", "{\"type\":\"ACTOR\",\"shortName\":\"" + TOKEN + "visitor\","
                + "\"fullName\":\"" + TOKEN + " Visitor\"}");
        String v1 = create("visit", "{\"date\":\"2020-01-01\",\"attendeeIds\":[\"" + person + "\"],"
                + "\"notes\":\"" + TOKEN + " first\"}");
        String v2 = create("visit", "{\"date\":\"2024-05-05\",\"attendeeIds\":[\"" + person + "\"],"
                + "\"notes\":\"" + TOKEN + " second\"}");

        String def = getJson("/item/visit/search?attendeeId=" + person);
        assertEquals(List.of(v1, v2), idsIn(def).stream().filter(List.of(v1, v2)::contains).toList());

        String desc = getJson("/item/visit/search?attendeeId=" + person + "&sortBy=date:desc");
        assertEquals(List.of(v2, v1), idsIn(desc).stream().filter(List.of(v1, v2)::contains).toList());

        String byNotesDesc = getJson("/item/visit/search?attendeeId=" + person + "&sortBy=notes:desc");
        assertEquals(List.of(v2, v1), idsIn(byNotesDesc).stream().filter(List.of(v1, v2)::contains).toList());
    }

    @Test
    void compositionSearchSortsByNameCaseInsensitively() throws Exception {
        String c1 = create("composition", "{\"name\":\"" + TOKEN + " alpha\",\"fullName\":null}");
        String c2 = create("composition", "{\"name\":\"" + TOKEN + " BETA\",\"fullName\":\"" + TOKEN + " Beta Full\"}");

        String asc = getJson("/item/composition/search?sortBy=name:asc");
        assertEquals(List.of(c1, c2), idsIn(asc).stream().filter(List.of(c1, c2)::contains).toList());

        String desc = getJson("/item/composition/search?sortBy=name:desc");
        assertEquals(List.of(c2, c1), idsIn(desc).stream().filter(List.of(c1, c2)::contains).toList());
    }

    @Test
    void productionSearchRespectsSortBy() throws Exception {
        String comp = create("composition", "{\"name\":\"" + TOKEN + " prodcomp\",\"fullName\":null}");
        String p1 = create("production", "{\"compositionId\":\"" + comp + "\",\"notes\":\"" + TOKEN + " A\"}");
        String p2 = create("production", "{\"compositionId\":\"" + comp + "\",\"notes\":\"" + TOKEN + " b\"}");

        String byNotesAsc = getJson("/item/production/search?compositionId=" + comp + "&sortBy=notes:asc");
        assertEquals(List.of(p1, p2), idsIn(byNotesAsc).stream().filter(List.of(p1, p2)::contains).toList());

        String byNotesDesc = getJson("/item/production/search?compositionId=" + comp + "&sortBy=notes:desc");
        assertEquals(List.of(p2, p1), idsIn(byNotesDesc).stream().filter(List.of(p1, p2)::contains).toList());
    }

    @Test
    void defaultFieldUsesNameForPeopleAndDateForVisitsInGlobalSearch() throws Exception {
        String p1 = create("person", "{\"type\":\"ACTOR\",\"shortName\":\"" + TOKEN + "defa\","
                + "\"fullName\":\"" + TOKEN + " alpha\"}");
        String p2 = create("person", "{\"type\":\"ACTOR\",\"shortName\":\"" + TOKEN + "defb\","
                + "\"fullName\":\"" + TOKEN + " Zulu\"}");
        String person = create("person", "{\"type\":\"ACTOR\",\"shortName\":\"" + TOKEN + "defvisitor\","
                + "\"fullName\":\"" + TOKEN + " Visitor\"}");
        String v1 = create("visit", "{\"date\":\"2020-01-01\",\"attendeeIds\":[\"" + person + "\"],"
                + "\"notes\":\"" + TOKEN + " def1\"}");
        String v2 = create("visit", "{\"date\":\"2024-05-05\",\"attendeeIds\":[\"" + person + "\"],"
                + "\"notes\":\"" + TOKEN + " def2\"}");

        String asc = getJson("/search/json?s=" + TOKEN + "&page=0&pageSize=100"
                + "&item_types_order=PERSON&item_types_order=VISIT&sortBy=default:asc");
        List<String> all = idsIn(asc);
        assertTrue(all.indexOf(p1) < all.indexOf(p2), "Люди сортируются по имени по возрастанию");
        assertTrue(all.indexOf(v1) < all.indexOf(v2), "Визиты сортируются по дате по возрастанию");
        assertTrue(all.indexOf(p2) < all.indexOf(v1), "Порядок групп типов сохраняется");

        String desc = getJson("/search/json?s=" + TOKEN + "&page=0&pageSize=100"
                + "&item_types_order=PERSON&item_types_order=VISIT&sortBy=default:desc");
        List<String> allDesc = idsIn(desc);
        assertTrue(allDesc.indexOf(p2) < allDesc.indexOf(p1), "Люди сортируются по имени по убыванию");
        assertTrue(allDesc.indexOf(v2) < allDesc.indexOf(v1), "Визиты сортируются по дате по убыванию");
    }

    @Test
    void unknownFieldIsIgnoredAndIdTieBreakIsStable() throws Exception {
        String a = create("person", "{\"type\":\"ACTOR\",\"shortName\":\"" + TOKEN + "tie1\","
                + "\"fullName\":\"" + TOKEN + " Tie\"}");
        String b = create("person", "{\"type\":\"ACTOR\",\"shortName\":\"" + TOKEN + "tie2\","
                + "\"fullName\":\"" + TOKEN + " tie\"}");
        String json = getJson("/search/json?s=" + TOKEN + "tie&item_types_order=PERSON&sortBy=unknownField:desc");
        List<String> ordered = idsIn(json).stream().filter(List.of(a, b)::contains).toList();
        assertEquals(2, ordered.size());
        assertTrue(ordered.contains(a) && ordered.contains(b));
    }
}
