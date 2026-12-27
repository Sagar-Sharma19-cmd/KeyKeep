package com.enviora.organization;

import com.enviora.organization.entity.Membership;
import com.enviora.organization.entity.MembershipRole;
import com.enviora.organization.entity.MembershipStatus;
import com.enviora.organization.entity.Organization;
import com.enviora.organization.repository.MembershipRepository;
import com.enviora.organization.repository.OrganizationRepository;
import com.enviora.shared.security.JwtService;
import com.enviora.user.entity.User;
import com.enviora.user.entity.UserStatus;
import com.enviora.user.repository.UserRepository;
import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class OrganizationControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JwtService jwtService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private OrganizationRepository organizationRepository;

    @Autowired
    private MembershipRepository membershipRepository;

    private User alice;
    private User bob;

    @BeforeEach
    void setUp() {
        alice = activeUser("Alice");
        bob = activeUser("Bob");
    }

    // ---- List ----

    @Test
    @DisplayName("List returns every active organization with the caller's role, sorted by name")
    void listsActiveOrganizations() throws Exception {
        Organization zeta = organization("Zeta", alice);
        Organization acme = organization("acme", bob);
        Organization mango = organization("Mango", bob);
        membership(alice, zeta, MembershipRole.OWNER, MembershipStatus.ACTIVE);
        membership(alice, acme, MembershipRole.VIEWER, MembershipStatus.ACTIVE);
        membership(alice, mango, MembershipRole.ADMIN, MembershipStatus.ACTIVE);
        membership(bob, acme, MembershipRole.OWNER, MembershipStatus.ACTIVE);

        getAs(alice, "/organizations")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].name", contains("acme", "Mango", "Zeta")))
                .andExpect(jsonPath("$[*].role", contains("VIEWER", "ADMIN", "OWNER")))
                .andExpect(jsonPath("$[0].id").value(acme.getId().toString()))
                .andExpect(jsonPath("$[0].slug").value(acme.getSlug()))
                .andExpect(jsonPath("$[0].createdAt").exists());
    }

    @Test
    @DisplayName("List is an empty array for a user without organizations")
    void listsNothing() throws Exception {
        membership(bob, organization("Bob Inc", bob), MembershipRole.OWNER, MembershipStatus.ACTIVE);

        getAs(alice, "/organizations").andExpect(status().isOk()).andExpect(jsonPath("$", hasSize(0)));
    }

    @Test
    @DisplayName("INVITED and SUSPENDED memberships are excluded from the list and give 404")
    void nonActiveMembershipsGrantNothing() throws Exception {
        Organization invited = organization("Invited", bob);
        Organization suspended = organization("Suspended", bob);
        membership(alice, invited, MembershipRole.ADMIN, MembershipStatus.INVITED);
        membership(alice, suspended, MembershipRole.OWNER, MembershipStatus.SUSPENDED);

        getAs(alice, "/organizations").andExpect(status().isOk()).andExpect(jsonPath("$", hasSize(0)));
        getAs(alice, "/organizations/" + invited.getId()).andExpect(status().isNotFound());
        getAs(alice, "/organizations/" + suspended.getId()).andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("A user id supplied by the client is ignored")
    void clientSuppliedUserIdIsIgnored() throws Exception {
        membership(bob, organization("Bob Inc", bob), MembershipRole.OWNER, MembershipStatus.ACTIVE);

        getAs(alice, "/organizations?userId=" + bob.getId())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(0)));
    }

    // ---- Details ----

    @Test
    @DisplayName("Details are returned to an active member")
    void returnsDetails() throws Exception {
        Organization acme = organization("Acme", bob);
        membership(alice, acme, MembershipRole.MEMBER, MembershipStatus.ACTIVE);

        getAs(alice, "/organizations/" + acme.getId())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(acme.getId().toString()))
                .andExpect(jsonPath("$.name").value("Acme"))
                .andExpect(jsonPath("$.role").value("MEMBER"));
    }

    @Test
    @DisplayName("Another user's organization is indistinguishable from a nonexistent one")
    void inaccessibleLooksNonexistent() throws Exception {
        Organization secret = organization("Bob Inc", bob);
        membership(bob, secret, MembershipRole.OWNER, MembershipStatus.ACTIVE);

        String inaccessible = notFoundBody("/organizations/" + secret.getId());
        String nonexistent = notFoundBody("/organizations/" + UUID.randomUUID());

        assertThat(inaccessible).isEqualTo(nonexistent).doesNotContain("Bob Inc");
    }

    @Test
    @DisplayName("Malformed organization id returns 400")
    void malformedId() throws Exception {
        getAs(alice, "/organizations/not-a-uuid")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400));
    }

    // ---- Revocation ----

    @Test
    @DisplayName("Suspending or deleting a membership removes access on the next request, even for the creator")
    void revokedMembershipLosesAccess() throws Exception {
        Organization acme = organization("Acme", alice);
        Membership membership = membership(alice, acme, MembershipRole.OWNER, MembershipStatus.ACTIVE);
        String path = "/organizations/" + acme.getId();
        getAs(alice, path).andExpect(status().isOk());

        membership.setStatus(MembershipStatus.SUSPENDED);
        membershipRepository.saveAndFlush(membership);
        getAs(alice, path).andExpect(status().isNotFound());

        membership.setStatus(MembershipStatus.ACTIVE);
        membershipRepository.saveAndFlush(membership);
        getAs(alice, path).andExpect(status().isOk());

        membershipRepository.delete(membership);
        membershipRepository.flush();
        getAs(alice, path).andExpect(status().isNotFound());
        getAs(alice, "/organizations").andExpect(jsonPath("$", hasSize(0)));
    }

    @Test
    @DisplayName("A token issued before the user was suspended stops working immediately")
    void suspendedUserLosesAccess() throws Exception {
        String token = jwtService.generateToken(alice.getId().toString());
        getWithToken(token, "/organizations").andExpect(status().isOk());

        alice.setStatus(UserStatus.SUSPENDED);
        userRepository.saveAndFlush(alice);

        getWithToken(token, "/organizations")
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401));
    }

    @Test
    @DisplayName("Both endpoints require authentication")
    void requiresAuthentication() throws Exception {
        mockMvc.perform(get("/organizations")).andExpect(status().isUnauthorized());
        mockMvc.perform(get("/organizations/" + UUID.randomUUID())).andExpect(status().isUnauthorized());
    }

    // ---- Creation ----

    @Test
    @DisplayName("A created organization is immediately available to its owner only")
    void createdOrganizationIsAccessible() throws Exception {
        String body = mockMvc.perform(post("/organizations")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + jwtService.generateToken(alice.getId().toString()))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"New Org\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.createdBy").value(alice.getId().toString()))
                .andReturn().getResponse().getContentAsString();
        String id = JsonPath.read(body, "$.id");

        getAs(alice, "/organizations/" + id).andExpect(status().isOk()).andExpect(jsonPath("$.role").value("OWNER"));
        getAs(bob, "/organizations/" + id).andExpect(status().isNotFound());
    }

    // ---- Helpers ----

    private ResultActions getAs(User user, String path) throws Exception {
        return getWithToken(jwtService.generateToken(user.getId().toString()), path);
    }

    private ResultActions getWithToken(String token, String path) throws Exception {
        return mockMvc.perform(get(path).header(HttpHeaders.AUTHORIZATION, "Bearer " + token));
    }

    private String notFoundBody(String path) throws Exception {
        return getAs(alice, path)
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
        organization.setSlug(name.toLowerCase().replace(' ', '-') + "-" + UUID.randomUUID().toString().substring(0, 8));
        organization.setCreatedBy(creator.getId());
        return organizationRepository.saveAndFlush(organization);
    }

    private Membership membership(User user, Organization organization, MembershipRole role, MembershipStatus status) {
        Membership membership = new Membership();
        membership.setUserId(user.getId());
        membership.setOrganizationId(organization.getId());
        membership.setRole(role);
        membership.setStatus(status);
        return membershipRepository.saveAndFlush(membership);
    }
}
