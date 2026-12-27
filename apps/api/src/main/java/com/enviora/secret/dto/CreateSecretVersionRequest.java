package com.enviora.secret.dto;

import com.enviora.secret.validator.ValidSecretValue;
import jakarta.validation.constraints.NotNull;

/** @param expectedVersion the version the caller believes is current; 409 if it no longer is */
public record CreateSecretVersionRequest(

    @ValidSecretValue
    SecretValue value,

    @NotNull(message = "Expected version is required")
    Integer expectedVersion
) {
}
