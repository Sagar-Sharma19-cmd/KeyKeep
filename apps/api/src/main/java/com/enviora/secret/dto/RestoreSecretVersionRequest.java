package com.enviora.secret.dto;

import jakarta.validation.constraints.NotNull;

/** @param expectedVersion the version the caller believes is current; 409 if it no longer is */
public record RestoreSecretVersionRequest(

    @NotNull(message = "Expected version is required")
    Integer expectedVersion
) {
}
