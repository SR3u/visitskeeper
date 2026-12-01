package sr3u.showvisitskeeper;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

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
}
