package com.enviora.secret.validator;

import jakarta.validation.Constraint;
import jakarta.validation.Payload;

import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

/** Requires a value of 1 byte to 64 KB of text. */
@Target(ElementType.FIELD)
@Retention(RetentionPolicy.RUNTIME)
@Constraint(validatedBy = SecretValueValidator.class)
public @interface ValidSecretValue {

    String message() default "Secret value is required";

    Class<?>[] groups() default {};

    Class<? extends Payload>[] payload() default {};
}
