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

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Текстовый поиск: trim по краям + нечувствительность к регистру (в т.ч. в БД).
 */
@SpringBootTest
@AutoConfigureMockMvc
@DirtiesContext(classMode = DirtiesContext.ClassMode.BEFORE_CLASS)
class SearchTrimCaseInsensitiveApiTests {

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
        adminToken = com.jayway.jsonpath.JsonPath.read(result.getResponse().getContentAsString(), "$.token");
    }

    private String createCompositionType(String value, String shortName) throws Exception {
        MvcResult r = mockMvc.perform(post("/item/composition_type")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"value\":\"" + value + "\",\"shortName\":\"" + shortName + "\",\"avatarUrl\":null}"))
                .andExpect(status().isCreated())
                .andReturn();
        return com.jayway.jsonpath.JsonPath.read(r.getResponse().getContentAsString(), "$.id");
    }

    private String createComposition(String name, String typeId) throws Exception {
        MvcResult r = mockMvc.perform(post("/item/composition")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"" + name + "\",\"fullName\":\"" + name + "\",\"typeId\":\"" + typeId
                                + "\",\"composerIds\":[],\"avatarUrl\":null}"))
                .andExpect(status().isCreated())
                .andReturn();
        return com.jayway.jsonpath.JsonPath.read(r.getResponse().getContentAsString(), "$.id");
    }

    @Test
    void globalSearchTrimsAndIgnoresCaseInDb() throws Exception {
        String typeId = createCompositionType("MixedType", "MixedType");
        createComposition("MixedCaseUniqueName", typeId);

        for (String s : new String[]{"mixedcaseuniquename", "MIXEDCASEUNIQUENAME", "MixedCaseUniqueName",
                "  MixedCaseUniqueName  ", "\tmixedcaseuniquename "}) {
            mockMvc.perform(get("/search/json")
                            .header("Authorization", "Bearer " + adminToken)
                            .param("s", s)
                            .param("limit", "50"))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.content[?(@.type=='COMPOSITION' && @.fullName =~ /.*MixedCaseUniqueName.*/)]").isNotEmpty());
        }
    }

    @Test
    void compositionTypeSearchTrimsAndIgnoresCase() throws Exception {
        createCompositionType("UniqueMixedType", "UniqueMixedType");
        mockMvc.perform(get("/search/json")
                        .header("Authorization", "Bearer " + adminToken)
                        .param("s", "  uniquemixedtype  ")
                        .param("limit", "50"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[?(@.type=='COMPOSITION_TYPE' && @.fullName=='UniqueMixedType')]").isNotEmpty());
    }

    @Test
    void likeWildcardsInSearchStringAreLiteral() throws Exception {
        String typeId = createCompositionType("WildcardType", "WildcardType");
        String id = createComposition("PlainUniqueName", typeId);
        // `_` и `%` не должны работать как SQL LIKE wildcard
        mockMvc.perform(get("/search/json").header("Authorization", "Bearer " + adminToken).param("s", "_").param("limit", "500"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[?(@.id=='" + id + "')]").doesNotExist());
        mockMvc.perform(get("/search/json").header("Authorization", "Bearer " + adminToken).param("s", "%").param("limit", "500"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[?(@.id=='" + id + "')]").doesNotExist());
    }

    @Test
    void productionSearchTrimsAndIgnoresCase() throws Exception {
        String typeId = createCompositionType("ProdType", "ProdType");
        String compositionId = createComposition("MixedCaseUniqueName", typeId);
        mockMvc.perform(post("/item/production")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"compositionId\":\"" + compositionId + "\",\"directorIds\":[],\"notes\":null,\"avatarUrl\":null}"))
                .andExpect(status().isCreated());
        mockMvc.perform(get("/item/production/search")
                        .header("Authorization", "Bearer " + adminToken)
                        .param("page", "0").param("pageSize", "10")
                        .param("s", "  MIXEDcaseuniquename  "))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content").isNotEmpty())
                .andExpect(jsonPath("$.content[0]._type").value("production"));
    }


    @Test
    void itemTypesOrderFiltersTypesAndOrder() throws Exception {
        // только PERSON
        mockMvc.perform(get("/search/json")
                        .header("Authorization", "Bearer " + adminToken)
                        .param("s", "").param("skip", "0").param("limit", "500")
                        .param("item_types_order", "PERSON"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[?(@.type!='PERSON')]").doesNotExist())
                .andExpect(jsonPath("$.content[?(@.type=='PERSON')]").exists());

        // только COMPOSITION_TYPE
        mockMvc.perform(get("/search/json")
                        .header("Authorization", "Bearer " + adminToken)
                        .param("s", "").param("skip", "0").param("limit", "500")
                        .param("item_types_order", "COMPOSITION_TYPE"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[?(@.type!='COMPOSITION_TYPE')]").doesNotExist())
                .andExpect(jsonPath("$.content[?(@.type=='COMPOSITION_TYPE')]").exists());

        // порядок: заданный порядок типов
        MvcResult ordered = mockMvc.perform(get("/search/json")
                        .header("Authorization", "Bearer " + adminToken)
                        .param("s", "").param("skip", "0").param("limit", "500")
                        .param("item_types_order", "COMPOSITION_TYPE", "PERSON"))
                .andExpect(status().isOk())
                .andReturn();
        String body = ordered.getResponse().getContentAsString();
        int firstType = body.indexOf("COMPOSITION_TYPE");
        int firstPerson = body.indexOf("\"type\":\"PERSON\"");
        org.junit.jupiter.api.Assertions.assertTrue(firstType >= 0 && firstPerson >= 0 && firstType < firstPerson,
                "COMPOSITION_TYPE должен идти раньше PERSON: " + body);
    }

}
