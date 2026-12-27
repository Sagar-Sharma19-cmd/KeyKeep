
package com.enviora.organization.dto;

import java.time.Instant;
import java.util.UUID;

public class OrganizationResponse {

    private UUID id;
    private String name;
    private String slug;
    private UUID createdBy;
    private Instant createdAt;

    public OrganizationResponse(
        UUID id,
        String name,
        String slug,
        UUID createdBy,
        Instant createdAt
    ) {
        this.id = id;
        this.name = name;
        this.slug = slug;
        this.createdBy = createdBy;
        this.createdAt = createdAt;
    }

    public UUID getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getSlug() {
        return slug;
    }

    public UUID getCreatedBy() {
        return createdBy;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}
