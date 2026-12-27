package com.enviora.environment.dto;

import java.time.Instant;
import java.util.UUID;

public record EnvironmentResponse(
    UUID id,
    String name,
    String slug,
    int displayOrder,
    Instant createdAt
) {
}
