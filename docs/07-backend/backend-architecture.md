# Backend Architecture Overview

- **Framework**: Spring Boot 3.4 / Java 21.
- **Security**: Spring Security filter chain with JWT Bearer Token validation.
- **Persistence**: Spring Data JPA + Hibernate + PostgreSQL.
- **Caching**: Spring Data Redis (supplementary).
- **Structure**: Modular Monolith organized by domain under `com.enviora.<feature>`.

## Projects and Environments

`ProjectAccessService` decides whether a user may access a project, through `OrganizationAccessService`. Every feature inside a project must call it first. `EnvironmentService` checks no permissions and must only be called after that check.

## Secrets and Audit

- `secret/service/SecretService` checks access, then the project status, then finds the secret inside its environment. It handles versions, locking and audit entries.
- `secret/encryption` contains all cryptography. Controllers and repositories never touch keys. See [encryption.md](../05-security/encryption.md).
- `SecretValue` wraps every decrypted value. Its `toString` prints `[REDACTED]`, so requests, responses and validation errors can be logged safely. Never pass a value around as a plain `String`.
- `AuditService.record` joins the caller's transaction, so an action and its audit entry are stored together or not at all.

## Running the Tests

Run `mvn test` in `apps/api`. The tests use an in-memory H2 database and do not run the migrations, so tests of triggers and expression indexes are skipped. After adding a migration, also run them against an empty, disposable PostgreSQL database with Flyway on. Never use the development database for this:

```bash
SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:55432/tests \
SPRING_DATASOURCE_USERNAME=... SPRING_DATASOURCE_PASSWORD=... \
SPRING_DATASOURCE_DRIVER_CLASS_NAME=org.postgresql.Driver \
SPRING_JPA_DATABASE_PLATFORM=org.hibernate.dialect.PostgreSQLDialect \
SPRING_JPA_HIBERNATE_DDL_AUTO=validate SPRING_FLYWAY_ENABLED=true mvn test
```
