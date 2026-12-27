package com.enviora.organization.dto;

import com.enviora.organization.entity.MembershipRole;

import java.time.Instant;
import java.util.UUID;

/**
 * An organization as seen by one of its members, including that member's role.
 */
public record OrganizationSummaryResponse(
    UUID id,
    String name,
    String slug,
    MembershipRole role,
    Instant createdAt
) {
}
