package com.enviora.secret.validator;

import com.enviora.secret.dto.SecretValue;
import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

import java.nio.charset.StandardCharsets;

public class SecretValueValidator implements ConstraintValidator<ValidSecretValue, SecretValue> {

    private static final int MAX_BYTES = 64 * 1024;

    @Override
    public boolean isValid(SecretValue value, ConstraintValidatorContext context) {
        if (value == null || value.text() == null || value.text().isEmpty()) {
            return false;
        }
        // Checked first because a string never has fewer bytes than characters.
        if (value.text().length() > MAX_BYTES
            || value.text().getBytes(StandardCharsets.UTF_8).length > MAX_BYTES) {
            return fail(context, "Secret value must be at most 64 KB");
        }
        // Broken surrogate pairs would silently be stored as question marks.
        if (!StandardCharsets.UTF_8.newEncoder().canEncode(value.text())) {
            return fail(context, "Secret value contains invalid text");
        }
        return true;
    }

    private static boolean fail(ConstraintValidatorContext context, String message) {
        context.disableDefaultConstraintViolation();
        context.buildConstraintViolationWithTemplate(message).addConstraintViolation();
        return false;
    }
}
