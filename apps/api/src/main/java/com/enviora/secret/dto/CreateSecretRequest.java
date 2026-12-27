package com.enviora.secret.dto;

import com.enviora.secret.validator.ValidSecretValue;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/** The name and description are trimmed. The value is kept exactly as sent. */
public record CreateSecretRequest(

    @NotNull(message = "Secret name is required")
    @Size(max = 100, message = "Secret name must be at most 100 characters")
    @Pattern(
        regexp = "[A-Za-z_][A-Za-z0-9_.-]*",
        message = "Secret name must start with a letter or underscore and contain only letters, digits, underscores, dots and hyphens"
    )
    String name,

    // PostgreSQL cannot store the null character.
    @Size(max = 500, message = "Description must be at most 500 characters")
    @Pattern(regexp = "[^\\x00]*", message = "Description contains an invalid character")
    String description,

    @ValidSecretValue
    SecretValue value
) {

    public CreateSecretRequest {
        name = name == null ? null : name.strip();
        description = description == null || description.isBlank() ? null : description.strip();
    }
}
