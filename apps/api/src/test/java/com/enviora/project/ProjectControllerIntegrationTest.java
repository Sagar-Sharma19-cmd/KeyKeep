package com.enviora.project;

import com.enviora.environment.entity.Environment;
import com.enviora.environment.repository.EnvironmentRepository;
import com.enviora.organization.entity.Membership;
import com.enviora.organization.entity.MembershipRole;
import com.enviora.organization.entity.MembershipStatus;
import com.enviora.organization.entity.Organization;
import com.enviora.organization.repository.MembershipRepository;
import com.enviora.organization.repository.OrganizationRepository;
import com.enviora.project.repository.ProjectRepository;
import com.enviora.shared.security.JwtService;
import com.enviora.user.entity.User;
import com.enviora.user.entity.UserStatus;
import com.enviora.user.repository.UserRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.request;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class ProjectControllerIntegrationTest {

    // Same pattern as the chk_projects_slug constraint in V7.
    private static final String SLUG_PATTERN = "^[a-z0-9]+(-[a-z0-9]+)*$";

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private JwtService jwtService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private OrganizationRepository organizationRepository;

    @Autowired
    private MembershipRepository membershipRepository;

    @Autowired
    private ProjectRepository projectRepository;

    @Autowired
    private EnvironmentRepository environmentRepository;

    private User alice;
    private User bob;
    private Organization acme;
    private Organization globex;

    /** Alice owns Acme and Bob owns Globex. Neither belongs to the other's organization. */
    @BeforeEach
    void setUp() {
        alice = activeUser("Alice");
        bob = activeUser("Bob");
        acme = organization("Acme", alice);
        globex = organization("Globex", bob);
        membership(alice, acme, MembershipRole.OWNER);
        membership(bob, globex, MembershipRole.OWNER);
    }

    // ---- Creation ----

    @Test
    @DisplayName("Creating a project returns it with exactly three environments in order")
    void createsProjectWithEnvironments() throws Exception {
        String id = JsonPath.read(create(alice, acme, "  Storefront API ", "  Public shop backend ")
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("Storefront API"))
                .andExpect(jsonPath("$.slug").value("storefront-api"))
                .andExpect(jsonPath("$.description").value("Public shop backend"))
                .andExpect(jsonPath("$.status").value("ACTIVE"))
                .andExpect(jsonPath("$.organizationId").value(acme.getId().toString()))
                .andExpect(jsonPath("$.organizationName").value("Acme"))
                .andExpect(jsonPath("$.role").value("OWNER"))
                .andExpect(jsonPath("$.createdAt").exists())
                .andExpect(jsonPath("$.environments[*].name", contains("Development", "Staging", "Production")))
                .andExpect(jsonPath("$.environments[*].slug", contains("development", "staging", "production")))
                .andExpect(jsonPath("$.environments[*].displayOrder", contains(0, 1, 2)))
                .andReturn().getResponse().getContentAsString(), "$.id");

        assertThat(environmentRepository.findAllByProjectIdInOrderByDisplayOrder(List.of(UUID.fromString(id))))
                .hasSize(3);
    }

    @Test
    @DisplayName("The description is optional and a blank one is stored as null")
    void optionalDescription() throws Exception {
        create(alice, acme, "One", null).andExpect(status().isCreated())
                .andExpect(jsonPath("$.description").isEmpty());
        create(alice, acme, "Two", "   ").andExpect(status().isCreated())
                .andExpect(jsonPath("$.description").isEmpty());
    }

    @Test
    @DisplayName("Invalid names and descriptions return 400 with a clear message")
    void validation() throws Exception {
        expectInvalid(create(alice, acme, null, null), "Project name is required");
        expectInvalid(create(alice, acme, "   ", null), "between 2 and 100 characters");
        expectInvalid(create(alice, acme, " a ", null), "between 2 and 100 characters");
        expectInvalid(create(alice, acme, "a".repeat(101), null), "between 2 and 100 characters");
        expectInvalid(create(alice, acme, "two\nlines", null), "single line of text");
        expectInvalid(create(alice, acme, "Valid", "a".repeat(501)), "at most 500 characters");
        expectInvalid(create(alice, acme, "Valid", "a\u0000b"), "invalid character");
        call(alice, HttpMethod.POST, projectsPath(acme), null).andExpect(status().isBadRequest());

        assertThat(projectRepository.count()).isZero();
    }

    @Test
    @DisplayName("The longest allowed values are accepted")
    void longestValues() throws Exception {
        String slug = JsonPath.read(create(alice, acme, "a".repeat(100), "b\n".repeat(249) + "bb")
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString(), "$.slug");

        assertThat(slug).matches(SLUG_PATTERN).hasSizeLessThanOrEqualTo(100);
    }

    @Test
    @DisplayName("Retrying a creation returns 409 and adds no project or environments")
    void duplicateName() throws Exception {
        UUID id = createdId(alice, acme, "Storefront");

        create(alice, acme, "Storefront", null)
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message", containsString("already exists")));
        create(alice, acme, " STOREFRONT ", null).andExpect(status().isConflict());

        assertThat(projectRepository.count()).isEqualTo(1);
        assertThat(environmentRepository.findAllByProjectIdInOrderByDisplayOrder(List.of(id))).hasSize(3);
        assertThat(environmentRepository.count()).isEqualTo(3);
    }

    @Test
    @DisplayName("Two organizations can use the same project name and slug")
    void sameNameInAnotherOrganization() throws Exception {
        create(alice, acme, "Storefront", null).andExpect(jsonPath("$.slug").value("storefront"));
        create(bob, globex, "Storefront", null)
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.slug").value("storefront"));
    }

    @Test
    @DisplayName("Different names that give the same slug stay distinct, and non-Latin names get a fallback")
    void slugCollisions() throws Exception {
        assertThat(createdSlug("Pay API")).isEqualTo("pay-api");
        assertThat(createdSlug("Pay-API")).matches("^pay-api-[0-9a-f]{8}$");
        assertThat(createdSlug("परियोजना")).isEqualTo("project");
    }

    @Test
    @DisplayName("The database refuses a second environment with the same name")
    void duplicateEnvironment() throws Exception {
        Environment duplicate = new Environment();
        duplicate.setProjectId(createdId(alice, acme, "Storefront"));
        duplicate.setName("Staging");
        duplicate.setSlug("staging-2");
        duplicate.setDisplayOrder(3);

        assertThatThrownBy(() -> environmentRepository.saveAndFlush(duplicate))
                .isInstanceOf(DataIntegrityViolationException.class);
    }

    // ---- List and details ----

    @Test
    @DisplayName("The list holds only the organization's active projects, sorted by name")
    void lists() throws Exception {
        createdId(alice, acme, "zeta");
        createdId(alice, acme, "Alpha");
        createdId(bob, globex, "Globex secret project");
        UUID archived = createdId(alice, acme, "Old");
        call(alice, HttpMethod.POST, "/projects/" + archived + "/archive", null).andExpect(status().isOk());

        call(alice, HttpMethod.GET, projectsPath(acme), null)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].name", contains("Alpha", "zeta")))
                .andExpect(jsonPath("$[0].environments[*].name", contains("Development", "Staging", "Production")))
                .andExpect(jsonPath("$[1].environments", hasSize(3)));
        call(alice, HttpMethod.GET, projectsPath(acme) + "?status=ARCHIVED", null)
                .andExpect(jsonPath("$[*].name", contains("Old")));
        call(alice, HttpMethod.GET, projectsPath(acme) + "?status=NOPE", null).andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("The list is an empty array for an organization without projects")
    void listsNothing() throws Exception {
        call(alice, HttpMethod.GET, projectsPath(acme), null)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(0)));
    }

    @Test
    @DisplayName("Details and environments are returned to a member")
    void details() throws Exception {
        String path = "/projects/" + createdId(alice, acme, "Storefront");

        call(alice, HttpMethod.GET, path, null)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Storefront"))
                .andExpect(jsonPath("$.organizationName").value("Acme"));
        String environments = call(alice, HttpMethod.GET, path + "/environments", null)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].name", contains("Development", "Staging", "Production")))
                .andReturn().getResponse().getContentAsString();
        String stagingId = JsonPath.read(environments, "$[1].id");
        call(alice, HttpMethod.GET, path + "/environments/" + stagingId, null)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Staging"));
    }

    @Test
    @DisplayName("Missing projects and environments return 404, malformed ids 400")
    void missing() throws Exception {
        UUID id = createdId(alice, acme, "Storefront");
        UUID unknown = UUID.randomUUID();

        call(alice, HttpMethod.GET, "/projects/" + unknown, null).andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Project not found"));
        call(alice, HttpMethod.GET, "/projects/" + unknown + "/environments", null).andExpect(status().isNotFound());
        call(alice, HttpMethod.GET, "/projects/" + id + "/environments/" + unknown, null)
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Environment not found"));
        call(alice, HttpMethod.GET, "/projects/not-a-uuid", null).andExpect(status().isBadRequest());
    }

    // ---- Update ----

    @Test
    @DisplayName("Updating changes the name and description but never the slug")
    void updates() throws Exception {
        String path = "/projects/" + createdId(alice, acme, "Storefront");

        call(alice, HttpMethod.PUT, path, body("Shop", "New text"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Shop"))
                .andExpect(jsonPath("$.slug").value("storefront"));
        call(alice, HttpMethod.PUT, path, body("Shop", null)).andExpect(status().isOk());
        call(alice, HttpMethod.GET, path, null)
                .andExpect(jsonPath("$.name").value("Shop"))
                .andExpect(jsonPath("$.description").isEmpty())
                .andExpect(jsonPath("$.environments", hasSize(3)));
    }

    @Test
    @DisplayName("Updating validates input and refuses another project's name, but allows a change of case")
    void updateConflicts() throws Exception {
        String path = "/projects/" + createdId(alice, acme, "Storefront");
        createdId(alice, acme, "Billing");

        expectInvalid(call(alice, HttpMethod.PUT, path, body("x", null)), "between 2 and 100 characters");
        call(alice, HttpMethod.PUT, path, body("billing", null)).andExpect(status().isConflict());
        call(alice, HttpMethod.PUT, path, body("STOREFRONT", null)).andExpect(status().isOk());
    }

    @Test
    @DisplayName("Fields that are not editable are ignored")
    void cannotMoveToAnotherOrganization() throws Exception {
        String path = "/projects/" + createdId(alice, acme, "Storefront");
        Map<String, Object> body = body("Storefront", null);
        body.put("organizationId", globex.getId());
        body.put("status", "ARCHIVED");

        call(alice, HttpMethod.PUT, path, body)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.organizationId").value(acme.getId().toString()))
                .andExpect(jsonPath("$.status").value("ACTIVE"));
    }

    // ---- Archive ----

    @Test
    @DisplayName("Archiving keeps the project and its environments, blocks editing, and can be undone")
    void archivesAndRestores() throws Exception {
        String path = "/projects/" + createdId(alice, acme, "Storefront");

        for (int attempt = 0; attempt < 2; attempt++) {
            call(alice, HttpMethod.POST, path + "/archive", null)
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.status").value("ARCHIVED"))
                    .andExpect(jsonPath("$.environments", hasSize(3)));
        }
        call(alice, HttpMethod.PUT, path, body("Shop", null)).andExpect(status().isConflict());
        create(alice, acme, "storefront", null)
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message", containsString("archived project")));

        call(alice, HttpMethod.POST, path + "/restore", null).andExpect(jsonPath("$.status").value("ACTIVE"));
        call(alice, HttpMethod.PUT, path, body("Shop", null)).andExpect(status().isOk());
    }

    @Test
    @DisplayName("Projects cannot be deleted")
    void noDelete() throws Exception {
        call(alice, HttpMethod.DELETE, "/projects/" + createdId(alice, acme, "Storefront"), null)
                .andExpect(status().isMethodNotAllowed());
    }

    // ---- Tenant isolation ----

    @Test
    @DisplayName("Another organization's project is indistinguishable from a missing one on every endpoint")
    void crossOrganizationAccess() throws Exception {
        UUID foreign = createdId(bob, globex, "Globex secret project");
        UUID environment = environmentRepository
                .findAllByProjectIdInOrderByDisplayOrder(List.of(foreign)).getFirst().getId();

        assertSameAsMissing(HttpMethod.GET, "/projects/%s", foreign, null);
        assertSameAsMissing(HttpMethod.PUT, "/projects/%s", foreign, body("Taken over", null));
        assertSameAsMissing(HttpMethod.POST, "/projects/%s/archive", foreign, null);
        assertSameAsMissing(HttpMethod.POST, "/projects/%s/restore", foreign, null);
        assertSameAsMissing(HttpMethod.GET, "/projects/%s/environments", foreign, null);
        assertSameAsMissing(HttpMethod.GET, "/projects/%s/environments/" + environment, foreign, null);
        assertSameAsMissing(HttpMethod.GET, "/organizations/%s/projects", globex.getId(), null);
        assertSameAsMissing(HttpMethod.POST, "/organizations/%s/projects", globex.getId(), body("Intruder", null));

        assertThat(projectRepository.findAll()).singleElement()
                .satisfies(project -> assertThat(project.getName()).isEqualTo("Globex secret project"));
    }

    @Test
    @DisplayName("An environment cannot be read through a different project")
    void environmentIsScopedToItsProject() throws Exception {
        UUID foreign = createdId(bob, globex, "Globex project");
        UUID environment = environmentRepository
                .findAllByProjectIdInOrderByDisplayOrder(List.of(foreign)).getFirst().getId();
        UUID own = createdId(alice, acme, "Storefront");

        call(alice, HttpMethod.GET, "/projects/" + own + "/environments/" + environment, null)
                .andExpect(status().isNotFound());
    }

    @ParameterizedTest
    @EnumSource(value = MembershipStatus.class, names = {"INVITED", "SUSPENDED"})
    @DisplayName("Only active memberships grant access")
    void inactiveMembership(MembershipStatus membershipStatus) throws Exception {
        UUID id = createdId(alice, acme, "Storefront");
        Membership membership = membership(bob, acme, MembershipRole.OWNER);
        call(bob, HttpMethod.GET, "/projects/" + id, null).andExpect(status().isOk());

        membership.setStatus(membershipStatus);
        membershipRepository.saveAndFlush(membership);

        call(bob, HttpMethod.GET, "/projects/" + id, null).andExpect(status().isNotFound());
        call(bob, HttpMethod.GET, projectsPath(acme), null).andExpect(status().isNotFound());
        create(bob, acme, "Another", null).andExpect(status().isNotFound());
    }

    // ---- Roles ----

    @ParameterizedTest
    @EnumSource(MembershipRole.class)
    @DisplayName("Everyone reads, viewers cannot edit, and only owners and admins archive")
    void roles(MembershipRole role) throws Exception {
        String path = "/projects/" + createdId(alice, acme, "Storefront");
        membership(bob, acme, role);
        int edit = role == MembershipRole.VIEWER ? 403 : 200;
        int manage = role == MembershipRole.OWNER || role == MembershipRole.ADMIN ? 200 : 403;

        call(bob, HttpMethod.GET, projectsPath(acme), null).andExpect(status().isOk());
        call(bob, HttpMethod.GET, path, null).andExpect(status().isOk())
                .andExpect(jsonPath("$.role").value(role.name()));
        call(bob, HttpMethod.GET, path + "/environments", null).andExpect(status().isOk());
        create(bob, acme, "Another", null).andExpect(status().is(edit == 200 ? 201 : 403));
        call(bob, HttpMethod.PUT, path, body("Renamed", null)).andExpect(status().is(edit));
        call(bob, HttpMethod.POST, path + "/archive", null).andExpect(status().is(manage));
        call(bob, HttpMethod.POST, path + "/restore", null).andExpect(status().is(manage));
    }

    @Test
    @DisplayName("Every endpoint requires authentication")
    void requiresAuthentication() throws Exception {
        String project = "/projects/" + createdId(alice, acme, "Storefront");

        for (MockHttpServletRequestBuilder anonymous : List.of(
                request(HttpMethod.GET, projectsPath(acme)),
                request(HttpMethod.POST, projectsPath(acme)),
                request(HttpMethod.GET, project),
                request(HttpMethod.PUT, project),
                request(HttpMethod.POST, project + "/archive"),
                request(HttpMethod.POST, project + "/restore"),
                request(HttpMethod.GET, project + "/environments"),
                request(HttpMethod.GET, project + "/environments/" + UUID.randomUUID()))) {
            mockMvc.perform(anonymous).andExpect(status().isUnauthorized());
        }
    }

    // ---- Helpers ----

    private static String projectsPath(Organization organization) {
        return "/organizations/" + organization.getId() + "/projects";
    }

    private static Map<String, Object> body(String name, String description) {
        Map<String, Object> body = new HashMap<>();
        body.put("name", name);
        body.put("description", description);
        return body;
    }

    private ResultActions create(User user, Organization organization, String name, String description)
            throws Exception {
        return call(user, HttpMethod.POST, projectsPath(organization), body(name, description));
    }

    private UUID createdId(User user, Organization organization, String name) throws Exception {
        String response = create(user, organization, name, null)
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        return UUID.fromString(JsonPath.read(response, "$.id"));
    }

    private String createdSlug(String name) throws Exception {
        return JsonPath.read(create(alice, acme, name, null)
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString(), "$.slug");
    }

    private ResultActions call(User user, HttpMethod method, String path, Object body) throws Exception {
        MockHttpServletRequestBuilder builder = request(method, path)
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + jwtService.generateToken(user.getId().toString()))
                .contentType(MediaType.APPLICATION_JSON);
        if (body != null) {
            builder.content(objectMapper.writeValueAsString(body));
        }
        return mockMvc.perform(builder);
    }

    private static void expectInvalid(ResultActions result, String message) throws Exception {
        result.andExpect(status().isBadRequest()).andExpect(jsonPath("$.message", containsString(message)));
    }

    /** Alice's response for a resource she cannot access must match the one for an unknown id. */
    private void assertSameAsMissing(HttpMethod method, String path, UUID foreignId, Object body) throws Exception {
        String foreign = notFoundBody(method, path.formatted(foreignId), body);
        String missing = notFoundBody(method, path.formatted(UUID.randomUUID()), body);

        assertThat(foreign).isEqualTo(missing).doesNotContain("Globex");
    }

    private String notFoundBody(HttpMethod method, String path, Object body) throws Exception {
        return call(alice, method, path, body)
                .andExpect(status().isNotFound())
                .andReturn().getResponse().getContentAsString()
                .replaceAll("\"timestamp\":\"[^\"]*\"", "");
    }

    private User activeUser(String name) {
        User user = new User();
        user.setName(name);
        user.setEmail(UUID.randomUUID() + "@example.com");
        user.setStatus(UserStatus.ACTIVE);
        return userRepository.saveAndFlush(user);
    }

    private Organization organization(String name, User creator) {
        Organization organization = new Organization();
        organization.setName(name);
        organization.setSlug(name.toLowerCase() + "-" + UUID.randomUUID().toString().substring(0, 8));
        organization.setCreatedBy(creator.getId());
        return organizationRepository.saveAndFlush(organization);
    }

    private Membership membership(User user, Organization organization, MembershipRole role) {
        Membership membership = new Membership();
        membership.setUserId(user.getId());
        membership.setOrganizationId(organization.getId());
        membership.setRole(role);
        membership.setStatus(MembershipStatus.ACTIVE);
        return membershipRepository.saveAndFlush(membership);
    }
}
