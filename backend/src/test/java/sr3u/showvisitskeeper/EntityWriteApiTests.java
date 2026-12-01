package sr3u.showvisitskeeper;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.hamcrest.Matchers.nullValue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class EntityWriteApiTests {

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

    @Test
    void createAndUpdatePerson() throws Exception {
        MvcResult result = mockMvc.perform(post("/item/person")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"type\":\"COMPOSER\",\"shortName\":\"testcomposer\",\"fullName\":\"Test Composer\",\"avatarUrl\":null}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$._type").value("person"))
                .andExpect(jsonPath("$.id").exists())
                .andExpect(jsonPath("$.shortName").value("testcomposer"))
                .andExpect(jsonPath("$.type").value("COMPOSER"))
                .andReturn();

        String id = com.jayway.jsonpath.JsonPath.read(result.getResponse().getContentAsString(), "$.id");

        mockMvc.perform(put("/item/person")
                        .header("Authorization", "Bearer " + adminToken)
                        .param("id", id)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"type\":\"CONDUCTOR\",\"shortName\":\"testcomposer2\",\"fullName\":\"Test Composer 2\",\"avatarUrl\":\"http://x\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(id))
                .andExpect(jsonPath("$.type").value("CONDUCTOR"))
                .andExpect(jsonPath("$.shortName").value("testcomposer2"))
                .andExpect(jsonPath("$.avatarUrl").value("http://x"));
    }

    @Test
    void personAvatarUrlLongerThan255CharactersIsStored() throws Exception {
        String longUrl = "https://sun9-69.vkuserphoto.ru/s/v1/ig2/" + "a".repeat(260);

        MvcResult created = mockMvc.perform(post("/item/person")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"type\":\"ACTOR\",\"shortName\":\"longavatar\",\"fullName\":\"Long Avatar\",\"avatarUrl\":\"" + longUrl + "\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.avatarUrl").value(longUrl))
                .andReturn();

        String id = com.jayway.jsonpath.JsonPath.read(created.getResponse().getContentAsString(), "$.id");

        mockMvc.perform(put("/item/person")
                        .header("Authorization", "Bearer " + adminToken)
                        .param("id", id)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"type\":\"ACTOR\",\"shortName\":\"longavatar\",\"fullName\":\"Long Avatar\",\"avatarUrl\":\"" + longUrl + "\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.avatarUrl").value(longUrl));
    }

    @Test
    void createVisit() throws Exception {
        mockMvc.perform(post("/item/visit")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"date\":\"2026-11-30\",\"venueId\":null,\"conductorId\":null,\"productionIds\":[],\"attendeeIds\":[],\"artistIds\":[],\"ticketPrice\":100.5,\"notes\":\"n\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$._type").value("visit"))
                .andExpect(jsonPath("$.id").exists())
                .andExpect(jsonPath("$.date").value("2026-11-30"))
                .andExpect(jsonPath("$.ticketPrice").value(100.5));
    }

    @Test
    void updateMissingReturns404() throws Exception {
        mockMvc.perform(put("/item/venue")
                        .header("Authorization", "Bearer " + adminToken)
                        .param("id", java.util.UUID.randomUUID().toString())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"shortName\":\"x\",\"fullName\":null,\"avatarUrl\":null}"))
                .andExpect(status().isNotFound());
    }

    @Test
    void deleteMissingReturns404() throws Exception {
        mockMvc.perform(delete("/item/venue")
                        .header("Authorization", "Bearer " + adminToken)
                        .param("id", java.util.UUID.randomUUID().toString()))
                .andExpect(status().isNotFound());
    }

    @Test
    void deleteVisitRemovesIt() throws Exception {
        MvcResult created = mockMvc.perform(post("/item/visit")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"date\":\"2026-12-02\",\"venueId\":null,\"conductorId\":null,\"productionIds\":[],\"attendeeIds\":[],\"artistIds\":[],\"ticketPrice\":null,\"notes\":null}"))
                .andExpect(status().isCreated())
                .andReturn();
        String id = com.jayway.jsonpath.JsonPath.read(created.getResponse().getContentAsString(), "$.id");

        mockMvc.perform(delete("/item/visit")
                        .header("Authorization", "Bearer " + adminToken)
                        .param("id", id))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/item/visit")
                        .header("Authorization", "Bearer " + adminToken)
                        .param("id", id))
                .andExpect(status().isNotFound());
    }

    @Test
    void deletePersonDetachesVisitConductor() throws Exception {
        MvcResult person = mockMvc.perform(post("/item/person")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"type\":\"CONDUCTOR\",\"shortName\":\"deletable\",\"fullName\":null,\"avatarUrl\":null}"))
                .andExpect(status().isCreated())
                .andReturn();
        String personId = com.jayway.jsonpath.JsonPath.read(person.getResponse().getContentAsString(), "$.id");

        MvcResult visit = mockMvc.perform(post("/item/visit")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"date\":\"2026-12-03\",\"venueId\":null,\"conductorId\":\"" + personId + "\",\"productionIds\":[],\"attendeeIds\":[\"" + personId + "\"],\"artistIds\":[\"" + personId + "\"],\"ticketPrice\":null,\"notes\":null}"))
                .andExpect(status().isCreated())
                .andReturn();
        String visitId = com.jayway.jsonpath.JsonPath.read(visit.getResponse().getContentAsString(), "$.id");

        mockMvc.perform(delete("/item/person")
                        .header("Authorization", "Bearer " + adminToken)
                        .param("id", personId))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/item/person")
                        .header("Authorization", "Bearer " + adminToken)
                        .param("id", personId))
                .andExpect(status().isNotFound());

        mockMvc.perform(get("/item/visit")
                        .header("Authorization", "Bearer " + adminToken)
                        .param("id", visitId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.conductorId").value(nullValue()))
                .andExpect(jsonPath("$.attendeeIds").isEmpty())
                .andExpect(jsonPath("$.artistIds").isEmpty());
    }

    @Test
    void deleteCompositionTypeDetachesComposition() throws Exception {
        MvcResult type = mockMvc.perform(post("/item/composition_type")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"value\":\"deletable_type\",\"shortName\":\"dt\",\"avatarUrl\":null}"))
                .andExpect(status().isCreated())
                .andReturn();
        String typeId = com.jayway.jsonpath.JsonPath.read(type.getResponse().getContentAsString(), "$.id");

        MvcResult composition = mockMvc.perform(post("/item/composition")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"deletable composition\",\"fullName\":null,\"typeId\":\"" + typeId + "\",\"composerIds\":[],\"avatarUrl\":null}"))
                .andExpect(status().isCreated())
                .andReturn();
        String compositionId = com.jayway.jsonpath.JsonPath.read(composition.getResponse().getContentAsString(), "$.id");

        mockMvc.perform(delete("/item/composition_type")
                        .header("Authorization", "Bearer " + adminToken)
                        .param("id", typeId))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/item/composition")
                        .header("Authorization", "Bearer " + adminToken)
                        .param("id", compositionId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.typeId").value(nullValue()))
                .andExpect(jsonPath("$.type").value(nullValue()));
    }

    @Test
    void blankStringsAreStoredAsNullForAllEntities() throws Exception {
        mockMvc.perform(post("/item/person")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"type\":\"COMPOSER\",\"shortName\":\"\",\"fullName\":\"   \",\"avatarUrl\":\"\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.shortName").value(nullValue()))
                .andExpect(jsonPath("$.fullName").value(nullValue()))
                .andExpect(jsonPath("$.avatarUrl").value(nullValue()));

        MvcResult person = mockMvc.perform(post("/item/person")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"type\":\"ACTOR\",\"shortName\":\"blankupdate\",\"fullName\":null,\"avatarUrl\":null}"))
                .andExpect(status().isCreated())
                .andReturn();
        String personId = com.jayway.jsonpath.JsonPath.read(person.getResponse().getContentAsString(), "$.id");

        mockMvc.perform(put("/item/person")
                        .header("Authorization", "Bearer " + adminToken)
                        .param("id", personId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"type\":\"ACTOR\",\"shortName\":\"\",\"fullName\":\" \",\"avatarUrl\":\"\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.shortName").value(nullValue()))
                .andExpect(jsonPath("$.fullName").value(nullValue()))
                .andExpect(jsonPath("$.avatarUrl").value(nullValue()));

        mockMvc.perform(post("/item/venue")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"shortName\":\"\",\"fullName\":\"  \",\"avatarUrl\":\"\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.shortName").value(nullValue()))
                .andExpect(jsonPath("$.fullName").value(nullValue()))
                .andExpect(jsonPath("$.avatarUrl").value(nullValue()));

        mockMvc.perform(post("/item/composition_type")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"value\":\"\",\"shortName\":\" \",\"avatarUrl\":\"\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.value").value(nullValue()))
                .andExpect(jsonPath("$.shortName").value(nullValue()))
                .andExpect(jsonPath("$.avatarUrl").value(nullValue()));

        mockMvc.perform(post("/item/composition")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"\",\"fullName\":\"  \",\"typeId\":null,\"composerIds\":[],\"avatarUrl\":\"\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value(nullValue()))
                .andExpect(jsonPath("$.fullName").value(nullValue()))
                .andExpect(jsonPath("$.avatarUrl").value(nullValue()));

        mockMvc.perform(post("/item/production")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"compositionId\":null,\"directorIds\":[],\"notes\":\"\",\"avatarUrl\":\"  \"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.notes").value(nullValue()))
                .andExpect(jsonPath("$.avatarUrl").value(nullValue()));

        mockMvc.perform(post("/item/visit")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"date\":\"2026-12-04\",\"venueId\":null,\"conductorId\":null,\"productionIds\":[],\"attendeeIds\":[],\"artistIds\":[],\"ticketPrice\":null,\"notes\":\"   \"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.notes").value(nullValue()));
    }
}
