package sr3u.showvisitskeeper;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import sr3u.showvisitskeeper.entities.Role;
import sr3u.showvisitskeeper.entities.UserEntity;
import sr3u.showvisitskeeper.repo.repositories.UserRepository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class EntityMergeApiTests {

    @Autowired
    MockMvc mockMvc;

    @Autowired
    UserRepository userRepository;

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

    // ---- helpers ----

    private String create(String kind, String body) throws Exception {
        MvcResult result = mockMvc.perform(post("/item/" + kind)
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isCreated())
                .andReturn();
        return com.jayway.jsonpath.JsonPath.read(result.getResponse().getContentAsString(), "$.id");
    }

    private String createPerson(String shortName) throws Exception {
        return create("person", "{\"type\":\"COMPOSER\",\"shortName\":\"" + shortName + "\",\"fullName\":null,\"avatarUrl\":null}");
    }

    private String getItemRaw(String kind, String id) throws Exception {
        return mockMvc.perform(get("/item/" + kind)
                        .header("Authorization", "Bearer " + adminToken)
                        .param("id", id))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
    }

    private void expectNotFound(String kind, String id) throws Exception {
        mockMvc.perform(get("/item/" + kind)
                        .header("Authorization", "Bearer " + adminToken)
                        .param("id", id))
                .andExpect(status().isNotFound());
    }

    private void merge(String kind, String keepId, String removeId, String body) throws Exception {
        mockMvc.perform(post("/item/" + kind + "/merge")
                        .header("Authorization", "Bearer " + adminToken)
                        .param("keepId", keepId)
                        .param("removeId", removeId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isOk());
    }

    // ---- person ----

    @Test
    void mergePersonRewiresAllReferencesAndDeletesRemoved() throws Exception {
        String keep = createPerson("keep");
        String remove = createPerson("remove");

        String compositionId = create("composition", "{\"name\":\"c\",\"fullName\":null,\"typeId\":null,\"composerIds\":[\"" + remove + "\"],\"avatarUrl\":null}");
        String productionId = create("production", "{\"compositionId\":null,\"directorIds\":[\"" + remove + "\"],\"notes\":null,\"avatarUrl\":null}");
        String visitId = create("visit", "{\"date\":\"2026-12-05\",\"venueId\":null,\"conductorId\":\"" + remove + "\",\"productionIds\":[],\"attendeeIds\":[\"" + remove + "\"],\"artistIds\":[\"" + remove + "\"],\"ticketPrice\":null,\"notes\":null}");

        merge("person", keep, remove, "{\"type\":\"DIRECTOR\",\"shortName\":\"merged\",\"fullName\":\"Merged Name\",\"avatarUrl\":\"http://x\"}");

        // поля сохранены в оставшейся сущности
        mockMvc.perform(get("/item/person").header("Authorization", "Bearer " + adminToken).param("id", keep))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(keep))
                .andExpect(jsonPath("$.type").value("DIRECTOR"))
                .andExpect(jsonPath("$.shortName").value("merged"))
                .andExpect(jsonPath("$.fullName").value("Merged Name"))
                .andExpect(jsonPath("$.avatarUrl").value("http://x"));
        expectNotFound("person", remove);

        String composition = getItemRaw("composition", compositionId);
        List<String> composerIds = com.jayway.jsonpath.JsonPath.read(composition, "$.composerIds");
        org.assertj.core.api.Assertions.assertThat(composerIds).contains(keep).doesNotContain(remove);

        String production = getItemRaw("production", productionId);
        List<String> directorIds = com.jayway.jsonpath.JsonPath.read(production, "$.directorIds");
        org.assertj.core.api.Assertions.assertThat(directorIds).contains(keep).doesNotContain(remove);

        String visit = getItemRaw("visit", visitId);
        org.assertj.core.api.Assertions.assertThat((String) com.jayway.jsonpath.JsonPath.read(visit, "$.conductorId")).isEqualTo(keep);
        List<String> attendeeIds = com.jayway.jsonpath.JsonPath.read(visit, "$.attendeeIds");
        List<String> artistIds = com.jayway.jsonpath.JsonPath.read(visit, "$.artistIds");
        org.assertj.core.api.Assertions.assertThat(attendeeIds).contains(keep).doesNotContain(remove);
        org.assertj.core.api.Assertions.assertThat(artistIds).contains(keep).doesNotContain(remove);
    }

    @Test
    void mergePersonRewiresUserPersonReference() throws Exception {
        String keep = createPerson("keep-user");
        String remove = createPerson("remove-user");

        UserEntity user = new UserEntity();
        user.setUsername("merge-person-user-" + UUID.randomUUID());
        user.setPasswordHash("hash");
        user.setRole(Role.READ);
        user.setPersonId(UUID.fromString(remove));
        user.setCreatedAt(LocalDateTime.now());
        userRepository.save(user);

        merge("person", keep, remove, "{\"type\":\"COMPOSER\",\"shortName\":\"x\",\"fullName\":null,\"avatarUrl\":null}");

        UserEntity reloaded = userRepository.findById(user.getId()).orElseThrow();
        org.assertj.core.api.Assertions.assertThat(reloaded.getPersonId()).isEqualTo(UUID.fromString(keep));
    }

    // ---- venue ----

    @Test
    void mergeVenueRewiresVisits() throws Exception {
        String keep = create("venue", "{\"shortName\":\"keep\",\"fullName\":null,\"avatarUrl\":null}");
        String remove = create("venue", "{\"shortName\":\"remove\",\"fullName\":null,\"avatarUrl\":null}");
        String visitId = create("visit", "{\"date\":\"2026-12-05\",\"venueId\":\"" + remove + "\",\"conductorId\":null,\"productionIds\":[],\"attendeeIds\":[],\"artistIds\":[],\"ticketPrice\":null,\"notes\":null}");

        merge("venue", keep, remove, "{\"shortName\":\"merged\",\"fullName\":null,\"avatarUrl\":null}");

        expectNotFound("venue", remove);
        String visit = getItemRaw("visit", visitId);
        org.assertj.core.api.Assertions.assertThat((String) com.jayway.jsonpath.JsonPath.read(visit, "$.venueId")).isEqualTo(keep);
    }

    // ---- composition_type ----

    @Test
    void mergeCompositionTypeRewiresCompositions() throws Exception {
        String keep = create("composition_type", "{\"value\":\"keep\",\"shortName\":\"keep\",\"avatarUrl\":null}");
        String remove = create("composition_type", "{\"value\":\"remove\",\"shortName\":\"remove\",\"avatarUrl\":null}");
        String compositionId = create("composition", "{\"name\":\"c\",\"fullName\":null,\"typeId\":\"" + remove + "\",\"composerIds\":[],\"avatarUrl\":null}");

        merge("composition_type", keep, remove, "{\"value\":\"merged\",\"shortName\":\"merged\",\"avatarUrl\":null}");

        expectNotFound("composition_type", remove);
        String composition = getItemRaw("composition", compositionId);
        org.assertj.core.api.Assertions.assertThat((String) com.jayway.jsonpath.JsonPath.read(composition, "$.typeId")).isEqualTo(keep);
    }

    // ---- composition ----

    @Test
    void mergeCompositionRewiresProductions() throws Exception {
        String keep = create("composition", "{\"name\":\"keep\",\"fullName\":null,\"typeId\":null,\"composerIds\":[],\"avatarUrl\":null}");
        String remove = create("composition", "{\"name\":\"remove\",\"fullName\":null,\"typeId\":null,\"composerIds\":[],\"avatarUrl\":null}");
        String productionId = create("production", "{\"compositionId\":\"" + remove + "\",\"directorIds\":[],\"notes\":null,\"avatarUrl\":null}");

        merge("composition", keep, remove, "{\"name\":\"merged\",\"fullName\":null,\"typeId\":null,\"composerIds\":[],\"avatarUrl\":null}");

        expectNotFound("composition", remove);
        String production = getItemRaw("production", productionId);
        org.assertj.core.api.Assertions.assertThat((String) com.jayway.jsonpath.JsonPath.read(production, "$.compositionId")).isEqualTo(keep);
    }

    // ---- production ----

    @Test
    void mergeProductionRewiresVisitProductionsWithoutDuplicates() throws Exception {
        String keep = create("production", "{\"compositionId\":null,\"directorIds\":[],\"notes\":null,\"avatarUrl\":null}");
        String remove = create("production", "{\"compositionId\":null,\"directorIds\":[],\"notes\":null,\"avatarUrl\":null}");
        String visitOnlyRemove = create("visit", "{\"date\":\"2026-12-05\",\"venueId\":null,\"conductorId\":null,\"productionIds\":[\"" + remove + "\"],\"attendeeIds\":[],\"artistIds\":[],\"ticketPrice\":null,\"notes\":null}");
        String visitBoth = create("visit", "{\"date\":\"2026-12-06\",\"venueId\":null,\"conductorId\":null,\"productionIds\":[\"" + keep + "\",\"" + remove + "\"],\"attendeeIds\":[],\"artistIds\":[],\"ticketPrice\":null,\"notes\":null}");

        merge("production", keep, remove, "{\"compositionId\":null,\"directorIds\":[],\"notes\":\"merged\",\"avatarUrl\":null}");

        expectNotFound("production", remove);

        List<String> onlyRemove = com.jayway.jsonpath.JsonPath.read(getItemRaw("visit", visitOnlyRemove), "$.productionIds");
        org.assertj.core.api.Assertions.assertThat(onlyRemove).containsExactly(keep);

        List<String> both = com.jayway.jsonpath.JsonPath.read(getItemRaw("visit", visitBoth), "$.productionIds");
        org.assertj.core.api.Assertions.assertThat(both).containsExactly(keep);
    }

    // ---- visit ----

    @Test
    void mergeVisitKeepsLeftFieldsAndDeletesRight() throws Exception {
        String keep = create("visit", "{\"date\":\"2026-12-05\",\"venueId\":null,\"conductorId\":null,\"productionIds\":[],\"attendeeIds\":[],\"artistIds\":[],\"ticketPrice\":1.5,\"notes\":\"a\"}");
        String remove = create("visit", "{\"date\":\"2026-12-06\",\"venueId\":null,\"conductorId\":null,\"productionIds\":[],\"attendeeIds\":[],\"artistIds\":[],\"ticketPrice\":2.5,\"notes\":\"b\"}");

        merge("visit", keep, remove,
                "{\"date\":\"2026-12-07\",\"venueId\":null,\"conductorId\":null,\"productionIds\":[],\"attendeeIds\":[],\"artistIds\":[],\"ticketPrice\":3.5,\"notes\":\"merged\"}");

        expectNotFound("visit", remove);
        mockMvc.perform(get("/item/visit").header("Authorization", "Bearer " + adminToken).param("id", keep))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(keep))
                .andExpect(jsonPath("$.date").value("2026-12-07"))
                .andExpect(jsonPath("$.ticketPrice").value(3.5))
                .andExpect(jsonPath("$.notes").value("merged"));
    }

    // ---- validation ----

    @Test
    void mergeRejectsSameId() throws Exception {
        String id = createPerson("same");
        mockMvc.perform(post("/item/person/merge")
                        .header("Authorization", "Bearer " + adminToken)
                        .param("keepId", id)
                        .param("removeId", id)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"type\":\"COMPOSER\",\"shortName\":\"x\",\"fullName\":null,\"avatarUrl\":null}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void mergeUnknownRemoveReturns404() throws Exception {
        String id = createPerson("known");
        mockMvc.perform(post("/item/person/merge")
                        .header("Authorization", "Bearer " + adminToken)
                        .param("keepId", id)
                        .param("removeId", UUID.randomUUID().toString())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"type\":\"COMPOSER\",\"shortName\":\"x\",\"fullName\":null,\"avatarUrl\":null}"))
                .andExpect(status().isNotFound());
    }

    @Test
    void mergeUnknownKeepReturns404() throws Exception {
        String id = createPerson("known2");
        mockMvc.perform(post("/item/person/merge")
                        .header("Authorization", "Bearer " + adminToken)
                        .param("keepId", UUID.randomUUID().toString())
                        .param("removeId", id)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"type\":\"COMPOSER\",\"shortName\":\"x\",\"fullName\":null,\"avatarUrl\":null}"))
                .andExpect(status().isNotFound());
    }

    @Test
    void mergeMissingParamsReturns400() throws Exception {
        mockMvc.perform(post("/item/person/merge")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"type\":\"COMPOSER\",\"shortName\":\"x\",\"fullName\":null,\"avatarUrl\":null}"))
                .andExpect(status().isBadRequest());
    }
}
