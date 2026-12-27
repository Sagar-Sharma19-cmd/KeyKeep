package com.enviora.project.dto;

import com.enviora.environment.dto.EnvironmentResponse;
import com.enviora.organization.entity.MembershipRole;
import com.enviora.project.entity.ProjectStatus;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

/**
 * A project as seen by a member of its organization. {@code role} is the caller's role there.
 */
public record ProjectResponse(
    UUID id,
    UUID organizationId,
    String organizationName,
    MembershipRole role,
    String name,
    String slug,
    String description,
    ProjectStatus status,
    List<EnvironmentResponse> environments,
    Instant createdAt,
    Instant updatedAt
) {
}
