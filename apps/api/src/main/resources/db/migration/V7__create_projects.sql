-- V7: Create projects
--
-- Projects are archived, never deleted, so every foreign key here is RESTRICT. Names are unique
-- within an organization regardless of case. Archived projects keep their name, so that
-- restoring one can never conflict.

CREATE TABLE projects (
    id UUID PRIMARY KEY,
    organization_id UUID NOT NULL,
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(100) NOT NULL,
    description VARCHAR(500),
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
    created_by UUID NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT uk_projects_organization_slug UNIQUE (organization_id, slug),
    CONSTRAINT fk_projects_organization
        FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE RESTRICT,
    CONSTRAINT fk_projects_created_by
        FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE RESTRICT,
    CONSTRAINT chk_projects_name CHECK (length(trim(name)) > 0),
    CONSTRAINT chk_projects_slug CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
    CONSTRAINT chk_projects_status CHECK (status IN ('ACTIVE', 'ARCHIVED'))
);

-- Also serves lookups by organization.
CREATE UNIQUE INDEX uk_projects_organization_name ON projects(organization_id, LOWER(name));

CREATE INDEX idx_projects_created_by ON projects(created_by);
