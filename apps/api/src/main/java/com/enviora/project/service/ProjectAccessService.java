package com.enviora.project.service;

import com.enviora.organization.entity.MembershipRole;
import com.enviora.organization.repository.OrganizationAccess;
import com.enviora.organization.service.OrganizationAccessService;
import com.enviora.project.entity.Project;
import com.enviora.project.repository.ProjectRepository;
import com.enviora.shared.exception.ApiException;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Set;
import java.util.UUID;

/**
 * Decides whether a user may access a project, through the organization that owns it. Features
 * inside a project must call it before reading or changing data.
 */
@Service
@RequiredArgsConstructor
public class ProjectAccessService {

    private final ProjectRepository projectRepository;
    private final OrganizationAccessService organizationAccessService;

    public record ProjectAccess(Project project, OrganizationAccess organization) {
    }

    /**
     * Unknown projects and projects in organizations the user cannot access give the same 404,
     * so neither reveals the other.
     */
    @Transactional(readOnly = true)
    public ProjectAccess requireAccess(UUID userId, UUID projectId) {
        return projectRepository.findById(projectId)
            .flatMap(project -> organizationAccessService.findActiveMembership(userId, project.getOrganizationId())
                .map(organization -> new ProjectAccess(project, organization)))
            .orElseThrow(() -> new ApiException("Project not found", HttpStatus.NOT_FOUND));
    }

    /** Members without one of the roles get 403. */
    @Transactional(readOnly = true)
    public ProjectAccess requireAccess(UUID userId, UUID projectId, Set<MembershipRole> roles) {
        ProjectAccess access = requireAccess(userId, projectId);
        organizationAccessService.requireRole(access.organization(), roles);
        return access;
    }
}
