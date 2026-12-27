package com.enviora.project.service;

import com.enviora.environment.dto.EnvironmentResponse;
import com.enviora.environment.service.EnvironmentService;
import com.enviora.organization.entity.MembershipRole;
import com.enviora.organization.repository.OrganizationAccess;
import com.enviora.organization.service.OrganizationAccessService;
import com.enviora.project.dto.ProjectRequest;
import com.enviora.project.dto.ProjectResponse;
import com.enviora.project.entity.Project;
import com.enviora.project.entity.ProjectStatus;
import com.enviora.project.repository.ProjectRepository;
import com.enviora.project.service.ProjectAccessService.ProjectAccess;
import com.enviora.shared.exception.ApiException;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.EnumSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

/**
 * Projects and access to their environments. Every method starts by checking the caller's
 * membership of the organization that owns the project. Any member may read.
 */
@Service
@RequiredArgsConstructor
public class ProjectService {

    private static final Set<MembershipRole> EDITORS =
        EnumSet.of(MembershipRole.OWNER, MembershipRole.ADMIN, MembershipRole.MEMBER);
    private static final Set<MembershipRole> MANAGERS =
        EnumSet.of(MembershipRole.OWNER, MembershipRole.ADMIN);

    // projects.slug is VARCHAR(100): base + "-" + 8-character suffix.
    private static final int SLUG_SUFFIX_LENGTH = 8;
    private static final int MAX_BASE_SLUG_LENGTH = 100 - SLUG_SUFFIX_LENGTH - 1;

    private final ProjectRepository projectRepository;
    private final OrganizationAccessService organizationAccessService;
    private final ProjectAccessService projectAccessService;
    private final EnvironmentService environmentService;

    /** Creates the project and its default environments together, or neither. */
    @Transactional
    public ProjectResponse createProject(UUID userId, UUID organizationId, ProjectRequest request) {
        OrganizationAccess access = organizationAccessService.requireRole(userId, organizationId, EDITORS);
        requireAvailableName(organizationId, request.name(), null);

        Project project = new Project();
        project.setOrganizationId(organizationId);
        project.setName(request.name());
        project.setSlug(generateSlug(organizationId, request.name()));
        project.setDescription(request.description());
        project.setCreatedBy(userId);
        saveUnique(project);

        return toResponse(project, access, environmentService.createDefaults(project.getId()));
    }

    @Transactional(readOnly = true)
    public List<ProjectResponse> listProjects(UUID userId, UUID organizationId, ProjectStatus status) {
        OrganizationAccess access = organizationAccessService.requireActiveMembership(userId, organizationId);
        List<Project> projects = projectRepository.findAllByOrganization(organizationId, status);
        Map<UUID, List<EnvironmentResponse>> environments =
            environmentService.findByProjects(projects.stream().map(Project::getId).toList());

        return projects.stream()
            .map(project -> toResponse(project, access, environments.getOrDefault(project.getId(), List.of())))
            .toList();
    }

    @Transactional(readOnly = true)
    public ProjectResponse getProject(UUID userId, UUID projectId) {
        ProjectAccess access = projectAccessService.requireAccess(userId, projectId);
        return toResponse(access.project(), access.organization());
    }

    @Transactional
    public ProjectResponse updateProject(UUID userId, UUID projectId, ProjectRequest request) {
        ProjectAccess access = projectAccessService.requireAccess(userId, projectId, EDITORS);
        Project project = access.project();

        if (project.getStatus() == ProjectStatus.ARCHIVED) {
            throw new ApiException("Restore this project before editing it", HttpStatus.CONFLICT);
        }
        requireAvailableName(project.getOrganizationId(), request.name(), project.getId());

        // The slug stays the same, because scripts and integrations may refer to it.
        project.setName(request.name());
        project.setDescription(request.description());
        saveUnique(project);

        return toResponse(project, access.organization());
    }

    /** Archives or restores a project. Repeating the same change has no further effect. */
    @Transactional
    public ProjectResponse changeStatus(UUID userId, UUID projectId, ProjectStatus status) {
        ProjectAccess access = projectAccessService.requireAccess(userId, projectId, MANAGERS);
        access.project().setStatus(status);
        projectRepository.saveAndFlush(access.project());

        return toResponse(access.project(), access.organization());
    }

    @Transactional(readOnly = true)
    public List<EnvironmentResponse> listEnvironments(UUID userId, UUID projectId) {
        return environmentService.findByProject(projectAccessService.requireAccess(userId, projectId).project().getId());
    }

    @Transactional(readOnly = true)
    public EnvironmentResponse getEnvironment(UUID userId, UUID projectId, UUID environmentId) {
        return environmentService.getByProject(projectAccessService.requireAccess(userId, projectId).project().getId(), environmentId);
    }

    /** {@code currentId} is the project being renamed, or null for a new one. */
    private void requireAvailableName(UUID organizationId, String name, UUID currentId) {
        projectRepository.findByName(organizationId, name)
            .filter(existing -> !existing.getId().equals(currentId))
            .ifPresent(existing -> {
                throw new ApiException(
                    existing.getStatus() == ProjectStatus.ARCHIVED
                        ? "An archived project already uses this name. Restore it or choose another name."
                        : "A project with this name already exists in this organization",
                    HttpStatus.CONFLICT
                );
            });
    }

    /** Two simultaneous requests can both pass the name check. The unique indexes then decide. */
    private void saveUnique(Project project) {
        try {
            projectRepository.saveAndFlush(project);
        } catch (DataIntegrityViolationException e) {
            throw new ApiException(
                "A project with this name already exists in this organization", HttpStatus.CONFLICT);
        }
    }

    /** Different names can give the same slug, such as "Pay API" and "Pay-API". The later one gets a suffix. */
    private String generateSlug(UUID organizationId, String name) {
        String slug = name.toLowerCase(Locale.ROOT)
            .replaceAll("[^a-z0-9]+", "-")
            .replaceAll("^-|-$", "");

        if (slug.length() > MAX_BASE_SLUG_LENGTH) {
            // The cut can land on a hyphen, which the slug format does not allow at the end.
            slug = slug.substring(0, MAX_BASE_SLUG_LENGTH).replaceAll("-$", "");
        }
        if (slug.isEmpty()) {
            slug = "project";
        }

        return projectRepository.existsByOrganizationIdAndSlug(organizationId, slug)
            ? slug + "-" + UUID.randomUUID().toString().substring(0, SLUG_SUFFIX_LENGTH)
            : slug;
    }

    private ProjectResponse toResponse(Project project, OrganizationAccess access) {
        return toResponse(project, access, environmentService.findByProject(project.getId()));
    }

    private static ProjectResponse toResponse(
        Project project,
        OrganizationAccess access,
        List<EnvironmentResponse> environments
    ) {
        return new ProjectResponse(
            project.getId(),
            project.getOrganizationId(),
            access.organization().getName(),
            access.membership().getRole(),
            project.getName(),
            project.getSlug(),
            project.getDescription(),
            project.getStatus(),
            environments,
            project.getCreatedAt(),
            project.getUpdatedAt()
        );
    }
}
