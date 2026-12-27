
-- V6: Create organization memberships

CREATE TABLE memberships (
                           id UUID PRIMARY KEY,

                           user_id UUID NOT NULL,

                           organization_id UUID NOT NULL,

                           role VARCHAR(30) NOT NULL,

                           status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',

                           created_at TIMESTAMP WITH TIME ZONE NOT NULL
                                                       DEFAULT CURRENT_TIMESTAMP,

                           updated_at TIMESTAMP WITH TIME ZONE NOT NULL
                                                       DEFAULT CURRENT_TIMESTAMP,

                           CONSTRAINT uk_memberships_user_organization
                             UNIQUE (user_id, organization_id),

                           CONSTRAINT fk_memberships_user
                             FOREIGN KEY (user_id)
                               REFERENCES users(id)
                               ON DELETE CASCADE,

                           CONSTRAINT fk_memberships_organization
                             FOREIGN KEY (organization_id)
                               REFERENCES organizations(id)
                               ON DELETE CASCADE,

                           CONSTRAINT chk_memberships_role
                             CHECK (role IN ('OWNER', 'ADMIN', 'MEMBER', 'VIEWER')),

                           CONSTRAINT chk_memberships_status
                             CHECK (status IN ('ACTIVE', 'INVITED', 'SUSPENDED'))
);

CREATE INDEX idx_memberships_organization_id
  ON memberships(organization_id);

CREATE INDEX idx_memberships_user_id
  ON memberships(user_id);
