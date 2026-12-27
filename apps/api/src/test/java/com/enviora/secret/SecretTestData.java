package com.enviora.secret;

import com.enviora.environment.dto.EnvironmentResponse;
import com.enviora.organization.entity.Membership;
import com.enviora.organization.entity.MembershipRole;
import com.enviora.organization.entity.MembershipStatus;
import com.enviora.organization.entity.Organization;
import com.enviora.organization.repository.MembershipRepository;
import com.enviora.organization.repository.OrganizationRepository;
import com.enviora.project.dto.ProjectRequest;
import com.enviora.project.dto.ProjectResponse;
import com.enviora.project.service.ProjectService;
import com.enviora.user.entity.User;
import com.enviora.user.entity.UserStatus;
import com.enviora.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.test.context.TestComponent;
import org.springframework.jdbc.core.JdbcTemplate;

import java.sql.Connection;
import java.util.UUID;

/** Creates the records that secrets depend on. */
@TestComponent
@RequiredArgsConstructor
class SecretTestData {

    private final UserRepository userRepository;
    private final OrganizationRepository organizationRepository;
    private final MembershipRepository membershipRepository;
    private final ProjectService projectService;
    private final JdbcTemplate jdbcTemplate;

    /** A project's development environment, with everything above it. */
    record Place(UUID ownerId, UUID organizationId, ProjectResponse project) {

        UUID projectId() {
            return project.id();
        }

        UUID environmentId() {
            return environment(0).id();
        }

        EnvironmentResponse environment(int order) {
            return project.environments().get(order);
        }

        String path() {
            return path(environmentId());
        }

        String path(UUID environmentId) {
            return "/projects/" + projectId() + "/environments/" + environmentId + "/secrets";
        }
    }

    Place place(String organizationName) {
        UUID ownerId = user(organizationName + " owner");
        Organization organization = new Organization();
        organization.setName(organizationName);
        organization.setSlug("test-" + UUID.randomUUID());
        organization.setCreatedBy(ownerId);
        organizationRepository.saveAndFlush(organization);
        membership(ownerId, organization.getId(), MembershipRole.OWNER);

        return new Place(ownerId, organization.getId(), projectService.createProject(
                ownerId, organization.getId(), new ProjectRequest("Storefront", null)));
    }

    UUID member(Place place, MembershipRole role) {
        UUID userId = user(role + " member");
        membership(userId, place.organizationId(), role);
        return userId;
    }

    /** False on H2, where Hibernate creates the tables without triggers and expression indexes. */
    boolean hasMigrations() {
        return "PostgreSQL".equals(jdbcTemplate.execute(
                (Connection connection) -> connection.getMetaData().getDatabaseProductName()));
    }

    private UUID user(String name) {
        User user = new User();
        user.setName(name);
        user.setEmail(UUID.randomUUID() + "@example.com");
        user.setStatus(UserStatus.ACTIVE);
        return userRepository.saveAndFlush(user).getId();
    }

    private void membership(UUID userId, UUID organizationId, MembershipRole role) {
        Membership membership = new Membership();
        membership.setUserId(userId);
        membership.setOrganizationId(organizationId);
        membership.setRole(role);
        membership.setStatus(MembershipStatus.ACTIVE);
        membershipRepository.saveAndFlush(membership);
    }
}
