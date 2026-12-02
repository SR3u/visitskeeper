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

@SpringBootTest
@AutoConfigureMockMvc
@DirtiesContext(classMode = DirtiesContext.ClassMode.BEFORE_CLASS)
class SearchNoFiltersApiTests {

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

    private String createComposition(String name) throws Exception {
        MvcResult comp = mockMvc.perform(post("/item/composition")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"" + name + "\",\"fullName\":\"" + name + "\",\"composerIds\":[],\"avatarUrl\":null}"))
                .andExpect(status().isCreated())
                .andReturn();
        return com.jayway.jsonpath.JsonPath.read(comp.getResponse().getContentAsString(), "$.id");
    }

    @Test
    void productionSearchWithoutFiltersFindsProductions() throws Exception {
        String compositionId = createComposition("UniqueProductionCompositionName");
        mockMvc.perform(post("/item/production")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"compositionId\":\"" + compositionId + "\",\"directorIds\":[],\"notes\":null,\"avatarUrl\":null}"))
                .andExpect(status().isCreated())
                .andReturn();

        // пустой поиск без фильтров возвращает постановки
        mockMvc.perform(get("/item/production/search")
                        .header("Authorization", "Bearer " + adminToken)
                        .param("page", "0")
                        .param("pageSize", "10"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content").isNotEmpty())
                .andExpect(jsonPath("$.content[?(@._type=='production')]").isNotEmpty());

        // текстовый поиск по отображаемому названию работает без других фильтров
        mockMvc.perform(get("/item/production/search")
                        .header("Authorization", "Bearer " + adminToken)
                        .param("page", "0")
                        .param("pageSize", "10")
                        .param("s", "UniqueProductionCompositionName"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content").isNotEmpty())
                .andExpect(jsonPath("$.content[0]._type").value("production"))
                .andExpect(jsonPath("$.content[0].displayName").value("UniqueProductionCompositionName ()"));
    }

    @Test
    void compositionSearchWithoutFiltersFindsCompositions() throws Exception {
        createComposition("UniqueCompositionNameXYZ");

        mockMvc.perform(get("/item/composition/search")
                        .header("Authorization", "Bearer " + adminToken)
                        .param("page", "0")
                        .param("pageSize", "10000"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content").isNotEmpty())
                .andExpect(jsonPath("$.content[?(@.name=='UniqueCompositionNameXYZ')]._type").value("composition"));
    }
}

