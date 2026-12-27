package com.enviora.project.controller;

import com.enviora.environment.dto.EnvironmentResponse;
import com.enviora.project.dto.ProjectRequest;
import com.enviora.project.dto.ProjectResponse;
import com.enviora.project.entity.ProjectStatus;
import com.enviora.project.service.ProjectService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequiredArgsConstructor
public class ProjectController {

    private final ProjectService projectService;

    @PostMapping("/organizations/{organizationId}/projects")
    @ResponseStatus(HttpStatus.CREATED)
    public ProjectResponse createProject(
        @PathVariable("organizationId") UUID organizationId,
        @Valid @RequestBody ProjectRequest request,
        Authentication authentication
    ) {
        return projectService.createProject(currentUserId(authentication), organizationId, request);
    }

    @GetMapping("/organizations/{organizationId}/projects")
    public List<ProjectResponse> listProjects(
        @PathVariable("organizationId") UUID organizationId,
        @RequestParam(name = "status", defaultValue = "ACTIVE") ProjectStatus status,
        Authentication authentication
    ) {
        return projectService.listProjects(currentUserId(authentication), organizationId, status);
    }

    @GetMapping("/projects/{projectId}")
    public ProjectResponse getProject(@PathVariable("projectId") UUID projectId, Authentication authentication) {
        return projectService.getProject(currentUserId(authentication), projectId);
    }

    @PutMapping("/projects/{projectId}")
    public ProjectResponse updateProject(
        @PathVariable("projectId") UUID projectId,
        @Valid @RequestBody ProjectRequest request,
        Authentication authentication
    ) {
        return projectService.updateProject(currentUserId(authentication), projectId, request);
    }

    @PostMapping("/projects/{projectId}/archive")
    public ProjectResponse archiveProject(@PathVariable("projectId") UUID projectId, Authentication authentication) {
        return projectService.changeStatus(currentUserId(authentication), projectId, ProjectStatus.ARCHIVED);
    }

    @PostMapping("/projects/{projectId}/restore")
    public ProjectResponse restoreProject(@PathVariable("projectId") UUID projectId, Authentication authentication) {
        return projectService.changeStatus(currentUserId(authentication), projectId, ProjectStatus.ACTIVE);
    }

    @GetMapping("/projects/{projectId}/environments")
    public List<EnvironmentResponse> listEnvironments(
        @PathVariable("projectId") UUID projectId,
        Authentication authentication
    ) {
        return projectService.listEnvironments(currentUserId(authentication), projectId);
    }

    @GetMapping("/projects/{projectId}/environments/{environmentId}")
    public EnvironmentResponse getEnvironment(
        @PathVariable("projectId") UUID projectId,
        @PathVariable("environmentId") UUID environmentId,
        Authentication authentication
    ) {
        return projectService.getEnvironment(currentUserId(authentication), projectId, environmentId);
    }

    private static UUID currentUserId(Authentication authentication) {
        return UUID.fromString(authentication.getName());
    }
}
