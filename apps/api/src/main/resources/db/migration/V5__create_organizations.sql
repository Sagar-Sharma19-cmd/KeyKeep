
-- V5: Create organizations

CREATE TABLE organizations (
                             id UUID PRIMARY KEY,

                             name VARCHAR(100) NOT NULL,

                             slug VARCHAR(100) NOT NULL,

                             created_by UUID NOT NULL,

                             created_at TIMESTAMP WITH TIME ZONE NOT NULL
                               DEFAULT CURRENT_TIMESTAMP,

                             updated_at TIMESTAMP WITH TIME ZONE NOT NULL
                               DEFAULT CURRENT_TIMESTAMP,

                             CONSTRAINT uk_organizations_slug
                               UNIQUE (slug),

                             CONSTRAINT fk_organizations_created_by
                               FOREIGN KEY (created_by)
                                 REFERENCES users(id)
                                 ON DELETE RESTRICT,

                             CONSTRAINT chk_organizations_name
                               CHECK (length(trim(name)) > 0),

                             CONSTRAINT chk_organizations_slug
                               CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
  );

CREATE INDEX idx_organizations_created_by
  ON organizations(created_by);
