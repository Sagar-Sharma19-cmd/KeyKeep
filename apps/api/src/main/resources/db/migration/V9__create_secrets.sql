-- V9: Create secrets
--
-- Holds metadata only. Encrypted values are in secret_versions. Secrets are archived, never
-- deleted. Names are unique within an environment regardless of case, and archived secrets
-- keep their name.

CREATE TABLE secrets (
    id UUID PRIMARY KEY,
    environment_id UUID NOT NULL,
    name VARCHAR(100) NOT NULL,
    description VARCHAR(500),
    current_version INTEGER NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
    created_by UUID NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    archived_at TIMESTAMP WITH TIME ZONE,

    CONSTRAINT fk_secrets_environment
        FOREIGN KEY (environment_id) REFERENCES environments(id) ON DELETE RESTRICT,
    CONSTRAINT fk_secrets_created_by
        FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE RESTRICT,
    CONSTRAINT chk_secrets_name CHECK (name ~ '^[A-Za-z_][A-Za-z0-9_.-]*$'),
    CONSTRAINT chk_secrets_current_version CHECK (current_version >= 1),
    CONSTRAINT chk_secrets_status CHECK (status IN ('ACTIVE', 'ARCHIVED')),
    CONSTRAINT chk_secrets_archived_at CHECK ((status = 'ARCHIVED') = (archived_at IS NOT NULL))
);

-- Also serves lookups by environment.
CREATE UNIQUE INDEX uk_secrets_environment_name ON secrets(environment_id, LOWER(name));

CREATE INDEX idx_secrets_created_by ON secrets(created_by);
