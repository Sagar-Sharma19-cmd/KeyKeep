package com.enviora.project.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * The editable fields of a project, used to create and to update one. Values are trimmed before
 * they are validated, and a blank description becomes null.
 */
public record ProjectRequest(

    @NotNull(message = "Project name is required")
    @Size(min = 2, max = 100, message = "Project name must be between 2 and 100 characters")
    @Pattern(regexp = "\\P{Cntrl}*", message = "Project name must be a single line of text")
    String name,

    // PostgreSQL cannot store the null character.
    @Size(max = 500, message = "Description must be at most 500 characters")
    @Pattern(regexp = "[^\\x00]*", message = "Description contains an invalid character")
    String description
) {

    public ProjectRequest {
        name = name == null ? null : name.strip();
        description = description == null || description.isBlank() ? null : description.strip();
    }
}
