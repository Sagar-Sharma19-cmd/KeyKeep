-- V11: Create audit_logs
--
-- Records who did what, and to which resource. It must never contain secret values, keys or
-- tokens. Rows never change (see V10 for the trigger function).

CREATE TABLE audit_logs (
    id UUID PRIMARY KEY,
    organization_id UUID NOT NULL,
    actor_id UUID NOT NULL,
    action VARCHAR(50) NOT NULL,
    project_id UUID,
    environment_id UUID,
    secret_id UUID,
    version_number INTEGER,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_audit_logs_organization
        FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE RESTRICT,
    CONSTRAINT fk_audit_logs_actor
        FOREIGN KEY (actor_id) REFERENCES users(id) ON DELETE RESTRICT,
    CONSTRAINT fk_audit_logs_project
        FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE RESTRICT,
    CONSTRAINT fk_audit_logs_environment
        FOREIGN KEY (environment_id) REFERENCES environments(id) ON DELETE RESTRICT,
    CONSTRAINT fk_audit_logs_secret
        FOREIGN KEY (secret_id) REFERENCES secrets(id) ON DELETE RESTRICT
);

CREATE INDEX idx_audit_logs_organization_created ON audit_logs(organization_id, created_at);
CREATE INDEX idx_audit_logs_secret ON audit_logs(secret_id);

CREATE TRIGGER trg_audit_logs_immutable
    BEFORE UPDATE OR DELETE ON audit_logs
    FOR EACH ROW EXECUTE FUNCTION reject_row_change();
