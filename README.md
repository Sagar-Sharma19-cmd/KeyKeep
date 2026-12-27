# KeyKeep

### Secrets management for developers.

KeyKeep is a developer-first secrets management platform designed to help developers and engineering teams securely manage application secrets, API keys, and environment variables across projects and deployment environments.

Instead of scattering credentials across `.env` files, deployment dashboards, and development machines, KeyKeep aims to provide one centralized place to organize and control access to application secrets.

> **Project status:** Early development. Features and architecture are actively being implemented.

---

## Product vision

KeyKeep aims to make secrets management simple for small engineering teams without sacrificing security or developer experience.

### Core product areas

- **Organizations:** Manage teams and organizational access.
- **Projects:** Organize applications and their resources.
- **Environments:** Separate development, staging, and production configurations.
- **Secrets:** Centrally manage application secrets and environment variables.
- **Access control:** Manage permissions through roles.
- **Auditability:** Track important actions and access events.
- **Developer experience:** Build toward API, CLI, and deployment integrations.

These are product goals; implementation status will be documented as development progresses.

---

## Technology stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 16, TypeScript |
| UI | Tailwind CSS |
| Data fetching | TanStack Query |
| Backend | Java 21, Spring Boot 3.4 |
| Security | Spring Security |
| Persistence | Spring Data JPA |
| Database | PostgreSQL 16 |
| Caching | Redis 7 |
| Infrastructure | Docker, Docker Compose |
| CI/CD | GitHub Actions |

---

## Architecture

KeyKeep currently follows a **modular monolith architecture**.

The application is organized into distinct modules with clear responsibilities. This keeps development and deployment manageable while allowing individual modules to evolve independently.

```text
KeyKeep/
├── apps/
│   ├── web/                # Next.js frontend
│   └── api/                # Spring Boot backend
│
├── packages/
│   ├── ui/                 # Shared UI components
│   ├── types/              # Shared TypeScript types
│   └── config/             # Shared configurations
│
├── infra/
│   ├── docker/             # Docker configurations
│   ├── nginx/              # Reverse proxy
│   └── monitoring/         # Monitoring configurations
│
├── docs/                   # Technical documentation
├── scripts/                # Development scripts
├── .github/
│   └── workflows/          # CI/CD workflows
│
├── docker-compose.yml
├── .env.example
└── AGENTS.md
```

---

## Getting started

### Prerequisites

- Node.js 20+
- Java JDK 21+
- Maven
- Docker
- Docker Compose

### 1. Clone the repository

```bash
git clone https://github.com/Sagar-Sharma19-cmd/KeyKeep.git

cd KeyKeep
```

### 2. Configure environment variables

```bash
cp .env.example .env
```

Configure the required local environment variables before starting the application.

Never commit your `.env` file or real credentials.

### 3. Start infrastructure

```bash
docker compose up -d
```

Check the containers:

```bash
docker compose ps
```

### 4. Start the backend

```bash
cd apps/api

set -a; . ../../.env; set +a
PORT=8080 mvn spring-boot:run -Dspring-boot.run.profiles=dev
```

The `dev` profile connects to the Docker PostgreSQL database on `localhost:5433`. The `local` profile uses a separate H2 file database, so accounts are not shared between the two.

`POSTGRES_PASSWORD`, `JWT_SECRET` (at least 32 bytes, generate one with `openssl rand -base64 48`) and `KEYKEEP_KEK` (exactly 32 bytes, generate one with `openssl rand -base64 32`) must be set in `.env`; the API will not start without them. `KEYKEEP_KEK` encrypts all stored secrets: keep a backup and do not replace it, or the secrets become unreadable (see [Secret Encryption](docs/05-security/encryption.md)). Spring Boot does not read `.env` automatically, so the commands above export it first. `PORT=8080` is set explicitly because `PORT` in `.env` is the frontend port. Keep the same `JWT_SECRET` between restarts, otherwise existing logins become invalid.

### 5. Start the frontend

In another terminal:

```bash
cd apps/web

npm install
npm run dev
```

The frontend is expected to be available at:

`http://localhost:3000`

The backend's actual port and API configuration should be verified against the application configuration before relying on these instructions.

---

## Security principles

Security is a core design requirement of KeyKeep.

Our implementation priorities include:

- Secure handling of sensitive credentials.
- Encryption of stored secret values.
- Strong authentication and authorization.
- Organization-level tenant isolation.
- Role-based access control.
- Protection against accidental secret exposure in logs.
- Auditable access and administrative actions.
- Secure configuration and key management.

Security claims will be documented against tested implementation rather than assumed from product requirements.

---

## Development philosophy

We believe in building software that developers can understand, maintain, and trust.

Our development principles:

1. Security-first engineering.
2. Clear separation of responsibilities.
3. No hardcoded credentials or secrets.
4. Automated testing and code review.
5. Documented architectural decisions.
6. Developer-friendly workflows.

---

## Project roadmap

- [x] Repository initialization
- [ ] Authentication and user management
- [ ] Organization management
- [x] Project and environment management
- [x] Secure secrets management
- [ ] Role-based access control
- [ ] Audit logs and secret versioning
- [ ] Developer API and CLI
- [ ] Deployment integrations
- [ ] Production deployment

---

## Contributing

KeyKeep is under active development. Contributions, suggestions, and discussions are welcome.

Please read [CONTRIBUTING.md](CONTRIBUTING.md) before submitting changes.

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE).

---

**KeyKeep — Secrets management for developers.**
