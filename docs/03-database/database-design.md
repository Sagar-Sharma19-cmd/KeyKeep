# Database Design Specification

> **Status**: Schema Specification

## Planned Database Tables

- `users`: User account credentials, names, statuses.
- `organizations`: Organization tenant entities.
- `organization_members`: Junction table mapping users to org roles (`OWNER`, `ADMIN`, `MEMBER`, `VIEWER`).
- `invitations`: Pending organization member invites.
- `projects`: Applications of an organization (V7, see below).
- `environments`: Development, staging and production of a project (V8, see below).
- `secrets`: Metadata of a secret in one environment (V9, see below).
- `secret_versions`: Encrypted values, numbered from 1 (V10, see below).
- `audit_logs`: Who did what to which resource (V11, see below).
- `refresh_tokens`: Active user refresh tokens for session management.

## Projects and Environments

- A project belongs to one organization, and an environment belongs to one project. Neither can move.
- Projects are archived through `projects.status` (`ACTIVE`, `ARCHIVED`), never deleted. Every foreign key is `ON DELETE RESTRICT`, so deleting a parent can never remove projects, environments or, later, secrets.
- Creating a project also creates three environments in the same transaction, with `display_order` 0, 1 and 2. Unique constraints on the name, slug and order prevent duplicates.
- Lengths: project name and slug 100, description 500 (nullable), environment name and slug 50.

## Secrets and Audit Logs

- `secrets` holds the name, description, status and `current_version`. Names match `[A-Za-z_][A-Za-z0-9_.-]*` and are unique within an environment, ignoring case.
- `secret_versions` holds the encrypted value as `BYTEA` columns, described in [encryption.md](../05-security/encryption.md). `restored_from_version` is set when a version copies an older one.
- `audit_logs` holds identifiers only. Never add a column that could contain a value, key or token.
- The `reject_row_change` trigger refuses updates and deletes in `secret_versions` and `audit_logs`.
- Every foreign key is `ON DELETE RESTRICT`.

The migrations need PostgreSQL. In the H2 `local` profile and in tests, Hibernate creates the tables from the entities instead, without triggers and expression indexes.

Migrations are managed via **Flyway** in `apps/api/src/main/resources/db/migration/`.
