package com.enviora.secret.dto;

import com.enviora.secret.entity.SecretStatus;

import java.time.Instant;
import java.util.UUID;

/** Metadata only. Values are returned by the reveal endpoint and nowhere else. */
public record SecretResponse(
    UUID id,
    UUID environmentId,
    String name,
    String description,
    SecretStatus status,
    int currentVersion,
    Instant createdAt,
    Instant updatedAt,
    Instant archivedAt
) {
}
