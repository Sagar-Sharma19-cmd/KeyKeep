package com.enviora.secret.dto;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

/**
 * A decrypted secret value. In JSON it is a plain string. Its {@code toString} hides the text, so
 * logging it, or a request, response or validation error that contains it, reveals nothing.
 */
public record SecretValue(@JsonValue String text) {

    @JsonCreator(mode = JsonCreator.Mode.DELEGATING)
    public SecretValue {
    }

    @Override
    public String toString() {
        return "[REDACTED]";
    }
}
