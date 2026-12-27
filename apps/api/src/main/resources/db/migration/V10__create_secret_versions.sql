-- V10: Create secret_versions
--
-- Each row is one encrypted value (see docs/05-security/encryption.md). Rows never change:
-- the trigger rejects updates and deletes, whoever sends them.

CREATE FUNCTION reject_row_change() RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    RAISE EXCEPTION 'Rows in % cannot be changed or deleted', TG_TABLE_NAME;
END;
$$;

CREATE TABLE secret_versions (
    id UUID PRIMARY KEY,
    secret_id UUID NOT NULL,
    version_number INTEGER NOT NULL,
    ciphertext BYTEA NOT NULL,
    nonce BYTEA NOT NULL,
    encrypted_dek BYTEA NOT NULL,
    key_id VARCHAR(255) NOT NULL,
    algorithm VARCHAR(30) NOT NULL,
    restored_from_version INTEGER,
    created_by UUID NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT uk_secret_versions_number UNIQUE (secret_id, version_number),
    CONSTRAINT fk_secret_versions_secret
        FOREIGN KEY (secret_id) REFERENCES secrets(id) ON DELETE RESTRICT,
    CONSTRAINT fk_secret_versions_restored_from
        FOREIGN KEY (secret_id, restored_from_version)
        REFERENCES secret_versions(secret_id, version_number) ON DELETE RESTRICT,
    CONSTRAINT fk_secret_versions_created_by
        FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE RESTRICT,
    CONSTRAINT chk_secret_versions_number CHECK (version_number >= 1),
    CONSTRAINT chk_secret_versions_restored_from CHECK (restored_from_version < version_number),
    -- A 128-bit tag plus at least one byte.
    CONSTRAINT chk_secret_versions_ciphertext CHECK (octet_length(ciphertext) > 16),
    CONSTRAINT chk_secret_versions_nonce CHECK (octet_length(nonce) = 12)
);

CREATE INDEX idx_secret_versions_created_by ON secret_versions(created_by);

CREATE TRIGGER trg_secret_versions_immutable
    BEFORE UPDATE OR DELETE ON secret_versions
    FOR EACH ROW EXECUTE FUNCTION reject_row_change();
