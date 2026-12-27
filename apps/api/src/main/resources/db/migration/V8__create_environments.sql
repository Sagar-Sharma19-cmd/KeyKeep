-- V8: Create environments
--
-- The unique constraints make it impossible for a project to receive its default environments
-- twice. uk_environments_project_order also serves ordered lookups by project.

CREATE TABLE environments (
    id UUID PRIMARY KEY,
    project_id UUID NOT NULL,
    name VARCHAR(50) NOT NULL,
    slug VARCHAR(50) NOT NULL,
    display_order INTEGER NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT uk_environments_project_order UNIQUE (project_id, display_order),
    CONSTRAINT uk_environments_project_name UNIQUE (project_id, name),
    CONSTRAINT uk_environments_project_slug UNIQUE (project_id, slug),
    CONSTRAINT fk_environments_project
        FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE RESTRICT,
    CONSTRAINT chk_environments_name CHECK (length(trim(name)) > 0),
    CONSTRAINT chk_environments_slug CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
    CONSTRAINT chk_environments_display_order CHECK (display_order >= 0)
);
