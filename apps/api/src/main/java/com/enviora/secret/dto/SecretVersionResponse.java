package com.enviora.secret.dto;

import java.time.Instant;

/**
 * @param restoredFromVersion the version whose value was copied, or null for a new value
 * @param createdBy           the author's name
 */
public record SecretVersionResponse(
    int versionNumber,
    Integer restoredFromVersion,
    String createdBy,
    Instant createdAt
) {
}
