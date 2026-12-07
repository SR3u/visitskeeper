package sr3u.showvisitskeeper;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class AuthApiTests {

    @Autowired
    MockMvc mockMvc;

    private String adminToken;

    @BeforeEach
    void loginAdmin() throws Exception {
        adminToken = login("admin", "admin");
    }

    // ---- аутентификация ----

    @Test
    void unauthenticatedRequestsAreRejected() throws Exception {
        mockMvc.perform(get("/item/person").param("id", UUID.randomUUID().toString()))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(get("/search/json")).andExpect(status().isUnauthorized());
        mockMvc.perform(get("/auth/me")).andExpect(status().isUnauthorized());
        mockMvc.perform(get("/auth/users")).andExpect(status().isUnauthorized());
        mockMvc.perform(post("/item/person").contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void loginWithWrongPasswordIsRejected() throws Exception {
        mockMvc.perform(post("/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"admin\",\"password\":\"wrong\"}"))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(post("/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"nobody\",\"password\":\"admin\"}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void loginReturnsTokenAndUserWithoutPassword() throws Exception {
        mockMvc.perform(post("/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"admin\",\"password\":\"admin\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").exists())
                .andExpect(jsonPath("$.user.username").value("admin"))
                .andExpect(jsonPath("$.user.role").value("ADMIN"))
                .andExpect(jsonPath("$.user.password").doesNotExist())
                .andExpect(jsonPath("$.user.passwordHash").doesNotExist());
    }

    @Test
    void meReturnsCurrentUser() throws Exception {
        mockMvc.perform(get("/auth/me").header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.username").value("admin"))
                .andExpect(jsonPath("$.role").value("ADMIN"))
                .andExpect(jsonPath("$.passwordHash").doesNotExist());
    }

    @Test
    void logoutInvalidatesToken() throws Exception {
        mockMvc.perform(post("/auth/logout").header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk());
        mockMvc.perform(get("/auth/me").header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isUnauthorized());
    }

    // ---- роли ----

    @Test
    void readUserCannotWriteItems() throws Exception {
        String readToken = createUserAndLogin("readuser", "pass", "READ");
        mockMvc.perform(get("/search/json").header("Authorization", "Bearer " + readToken))
                .andExpect(status().isOk());
        mockMvc.perform(post("/item/person").header("Authorization", "Bearer " + readToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"type\":\"COMPOSER\",\"shortName\":\"x\",\"fullName\":\"X\",\"avatarUrl\":null}"))
                .andExpect(status().isForbidden());
        mockMvc.perform(put("/item/person").header("Authorization", "Bearer " + readToken)
                        .param("id", UUID.randomUUID().toString())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"type\":\"COMPOSER\",\"shortName\":\"x\",\"fullName\":\"X\",\"avatarUrl\":null}"))
                .andExpect(status().isForbidden());
    }

    @Test
    void writeUserCanWriteItemsButNotManageUsers() throws Exception {
        String writeToken = createUserAndLogin("writeuser", "pass", "WRITE");
        String id = mockMvc.perform(post("/item/person").header("Authorization", "Bearer " + writeToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"type\":\"COMPOSER\",\"shortName\":\"w\",\"fullName\":\"W\",\"avatarUrl\":null}"))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        String personId = com.jayway.jsonpath.JsonPath.read(id, "$.id");
        mockMvc.perform(put("/item/person").header("Authorization", "Bearer " + writeToken)
                        .param("id", personId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"type\":\"CONDUCTOR\",\"shortName\":\"w2\",\"fullName\":\"W\",\"avatarUrl\":null}"))
                .andExpect(status().isOk());
        mockMvc.perform(get("/auth/users").header("Authorization", "Bearer " + writeToken))
                .andExpect(status().isForbidden());
        mockMvc.perform(post("/auth/users").header("Authorization", "Bearer " + writeToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"x\",\"password\":\"x\"}"))
                .andExpect(status().isForbidden());
    }

    @Test
    void readUserCannotManageUsers() throws Exception {
        String readToken = createUserAndLogin("readuser2", "pass", "READ");
        mockMvc.perform(get("/auth/users").header("Authorization", "Bearer " + readToken))
                .andExpect(status().isForbidden());
    }

    // ---- управление пользователями (ADMIN) ----

    @Test
    void adminCreatesListsEditsDeletesUsers() throws Exception {
        // создание
        MvcResult created = mockMvc.perform(post("/auth/users").header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"bob\",\"password\":\"secret\",\"role\":\"WRITE\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.username").value("bob"))
                .andExpect(jsonPath("$.role").value("WRITE"))
                .andExpect(jsonPath("$.password").doesNotExist())
                .andExpect(jsonPath("$.passwordHash").doesNotExist())
                .andReturn();
        String bobId = com.jayway.jsonpath.JsonPath.read(created.getResponse().getContentAsString(), "$.id");

        // вход новым пользователем
        String bobToken = login("bob", "secret");

        // список
        mockMvc.perform(get("/auth/users").header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.username=='bob')]").exists())
                .andExpect(jsonPath("$[?(@.username=='admin')]").exists());

        // редактирование роли
        mockMvc.perform(put("/auth/users").header("Authorization", "Bearer " + adminToken)
                        .param("id", bobId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"role\":\"READ\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.role").value("READ"));

        // смена пароля администратором
        mockMvc.perform(put("/auth/users").header("Authorization", "Bearer " + adminToken)
                        .param("id", bobId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"password\":\"newsecret\"}"))
                .andExpect(status().isOk());
        login("bob", "newsecret");

        // удаление
        mockMvc.perform(delete("/auth/users").header("Authorization", "Bearer " + adminToken).param("id", bobId))
                .andExpect(status().isNoContent());
        // токен удалённого пользователя больше не работает
        mockMvc.perform(get("/auth/me").header("Authorization", "Bearer " + bobToken))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(get("/auth/me").header("Authorization", "Bearer " + bobToken)
                ).andExpect(status().isUnauthorized());
    }

    @Test
    void adminCannotDeleteSelf() throws Exception {
        String adminId = currentUserId(adminToken);
        mockMvc.perform(delete("/auth/users").header("Authorization", "Bearer " + adminToken).param("id", adminId))
                .andExpect(status().isBadRequest());
    }

    @Test
    void deleteUnknownUserReturns404() throws Exception {
        mockMvc.perform(delete("/auth/users").header("Authorization", "Bearer " + adminToken)
                        .param("id", UUID.randomUUID().toString()))
                .andExpect(status().isNotFound());
    }

    @Test
    void updateUnknownUserReturns404() throws Exception {
        mockMvc.perform(put("/auth/users").header("Authorization", "Bearer " + adminToken)
                        .param("id", UUID.randomUUID().toString())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"role\":\"READ\"}"))
                .andExpect(status().isNotFound());
    }

    @Test
    void duplicateUsernameIsRejected() throws Exception {
        mockMvc.perform(post("/auth/users").header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"admin\",\"password\":\"x\"}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void missingUsernameOrPasswordIsRejected() throws Exception {
        mockMvc.perform(post("/auth/users").header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"\",\"password\":\"x\"}"))
                .andExpect(status().isBadRequest());
        mockMvc.perform(post("/auth/users").header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"x\",\"password\":\"\"}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void unknownPersonIdIsRejected() throws Exception {
        mockMvc.perform(post("/auth/users").header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"x\",\"password\":\"x\",\"personId\":\"" + UUID.randomUUID() + "\"}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void defaultRoleIsRead() throws Exception {
        mockMvc.perform(post("/auth/users").header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"norole\",\"password\":\"x\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.role").value("READ"));
    }

    // ---- редактирование себя ----

    @Test
    void userEditsSelfAndCannotChangeRole() throws Exception {
        String token = createUserAndLogin("selfedit", "pass", "WRITE");
        mockMvc.perform(put("/auth/me").header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"password\":\"newpass\",\"role\":\"ADMIN\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.role").value("WRITE"));
        // старый пароль больше не работает, новый — работает
        mockMvc.perform(post("/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"selfedit\",\"password\":\"pass\"}"))
                .andExpect(status().isUnauthorized());
        login("selfedit", "newpass");
    }

    @Test
    void readUserCannotEditSelf() throws Exception {
        String token = createUserAndLogin("readonlyself", "pass", "READ");
        mockMvc.perform(put("/auth/me").header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"password\":\"newpass\"}"))
                .andExpect(status().isForbidden());
    }

    @Test
    void userSelectsAndClearsPerson() throws Exception {
        // создаём PERSON
        MvcResult person = mockMvc.perform(post("/item/person").header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"type\":\"OTHER\",\"shortName\":\"me-person\",\"fullName\":\"Me\",\"avatarUrl\":null}"))
                .andExpect(status().isCreated())
                .andReturn();
        String personId = com.jayway.jsonpath.JsonPath.read(person.getResponse().getContentAsString(), "$.id");

        String token = createUserAndLogin("personuser", "pass", "WRITE");

        // выбор соответствующего PERSON
        mockMvc.perform(put("/auth/me").header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"personId\":\"" + personId + "\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.personId").value(personId));

        // очистка
        mockMvc.perform(put("/auth/me").header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"personId\":null}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.personId").doesNotExist());
    }

    @Test
    void adminSetsPersonForUser() throws Exception {
        MvcResult person = mockMvc.perform(post("/item/person").header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"type\":\"OTHER\",\"shortName\":\"p2\",\"fullName\":\"P\",\"avatarUrl\":null}"))
                .andExpect(status().isCreated())
                .andReturn();
        String personId = com.jayway.jsonpath.JsonPath.read(person.getResponse().getContentAsString(), "$.id");

        MvcResult created = mockMvc.perform(post("/auth/users").header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"withperson\",\"password\":\"x\",\"personId\":\"" + personId + "\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.personId").value(personId))
                .andReturn();
        String userId = com.jayway.jsonpath.JsonPath.read(created.getResponse().getContentAsString(), "$.id");

        mockMvc.perform(put("/auth/users").header("Authorization", "Bearer " + adminToken)
                        .param("id", userId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"personId\":null}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.personId").doesNotExist());
    }

    // ---- начальный администратор ----

    @Test
    void initialAdminExists() throws Exception {
        mockMvc.perform(get("/auth/me").header("Authorization", "Bearer " + adminToken))
                .andExpect(jsonPath("$.username").value("admin"))
                .andExpect(jsonPath("$.role").value("ADMIN"));
    }

    // ---- helpers ----

    private String login(String username, String password) throws Exception {
        MvcResult result = mockMvc.perform(post("/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"" + username + "\",\"password\":\"" + password + "\"}"))
                .andExpect(status().isOk())
                .andReturn();
        return com.jayway.jsonpath.JsonPath.read(result.getResponse().getContentAsString(), "$.token");
    }

    private String createUserAndLogin(String username, String password, String role) throws Exception {
        mockMvc.perform(post("/auth/users").header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"" + username + "\",\"password\":\"" + password + "\",\"role\":\"" + role + "\"}"))
                .andExpect(status().isCreated());
        return login(username, password);
    }

    private String currentUserId(String token) throws Exception {
        MvcResult result = mockMvc.perform(get("/auth/me").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andReturn();
        return com.jayway.jsonpath.JsonPath.read(result.getResponse().getContentAsString(), "$.id");
    }
}
