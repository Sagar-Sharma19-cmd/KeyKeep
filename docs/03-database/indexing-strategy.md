# Indexing Strategy Specification

## Planned Database Indexes

- `users(email)`: Unique index for fast authentication lookup.
- `organization_members(organization_id, user_id)`: Unique compound index.
- `projects(organization_id, LOWER(name))`: Unique index for project names, ignoring case. Also serves lookups by organization. It exists only in the migration, because JPA annotations cannot describe it.
- `projects(organization_id, slug)`: Unique constraint.
- `projects(created_by)`: Index for the foreign key to `users`.
- `environments(project_id, display_order)`: Unique constraint. Also serves ordered lookups by project.
- `environments(project_id, name)` and `environments(project_id, slug)`: Unique constraints.
- `secrets(environment_id, LOWER(name))`: Unique index for secret names, ignoring case. Only in the migration, like the one for project names.
- `secret_versions(secret_id, version_number)`: Unique constraint. Also serves the version history.
- `audit_logs(organization_id, created_at)`: B-tree index for efficient timeline queries.
- `audit_logs(secret_id)`, `secrets(created_by)` and `secret_versions(created_by)`: Indexes for foreign keys.
