# REST API Specification Outline

Base Path: `/api/v1`

## Authentication Endpoints

### 1. Register User
`POST /api/v1/auth/register`

Registers a new user account on the Enviora platform with `PENDING_VERIFICATION` status and triggers an email verification link.

#### Request Body
```json
{
  "name": "Sagar Sharma",
  "email": "sagar@example.com",
  "password": "StrongPassword123"
}
```

#### Validation Rules
- `name`: Required, non-blank string.
- `email`: Required, valid email format, normalized to lowercase. Must be unique.
- `password`: Required, minimum 8 characters.

#### Response Body (201 Created)
```json
{
  "id": "c56a4180-65aa-42ec-a945-5fd21dec0538",
  "name": "Sagar Sharma",
  "email": "sagar@example.com",
  "status": "PENDING_VERIFICATION",
  "createdAt": "2026-08-08T14:46:35.319Z"
}
```

#### Error Responses
- `400 Bad Request`: Validation failure.
- `409 Conflict`: Account with this email address already exists.

---

### 2. Verify Email
`GET /api/v1/auth/verify-email?token={token}`

Verifies an account using a high-entropy single-use verification token.

#### Query Parameters
- `token`: Required. 64-character hex verification token string.

#### Response Body (200 OK)
```json
{
  "message": "Email address verified successfully. You may now sign in."
}
```

#### Error Responses
- `400 Bad Request`: Token missing, invalid, expired, or already consumed.

---

### 3. Resend Verification Link
`POST /api/v1/auth/resend-verification`

Resends a new verification email to the user if an unverified account exists. Rate-limited to 3 requests per 15 minutes.

#### Request Body
```json
{
  "email": "sagar@example.com"
}
```

#### Response Body (200 OK)
```json
{
  "message": "If an unverified account exists for this email address, a new verification link has been sent."
}
```

#### Error Responses
- `429 Too Many Requests`: Rate limit exceeded.

---

### 4. User Login
`POST /api/v1/auth/login`

Authenticates an active user account and returns a signed JWT access token.

#### Request Body
```json
{
  "email": "sagar@example.com",
  "password": "StrongPassword123"
}
```

#### Response Body (200 OK)
```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9...",
  "user": {
    "id": "c56a4180-65aa-42ec-a945-5fd21dec0538",
    "name": "Sagar Sharma",
    "email": "sagar@example.com",
    "status": "ACTIVE"
  }
}
```

#### Error Responses
- `401 Unauthorized`: Invalid email or password, OR email verification required (`PENDING_VERIFICATION`).

---

### 5. Google OAuth 2.0 Authorization Endpoint
`GET /api/v1/auth/oauth2/google`

Initiates the Google OAuth 2.0 / OpenID Connect authorization code flow by redirecting the browser to Google's OAuth consent screen.

#### Redirection Flow
```
GET /api/v1/auth/oauth2/google
  ↓ (302 Redirect to accounts.google.com)
Google User Consent
  ↓ (Redirect to /api/v1/auth/oauth2/code/google?code=...&state=...)
Backend Token Exchange & User Matching
  ↓ (302 Redirect to frontend /login/oauth/callback?token={jwt})
Next.js Application
```

#### Callback Parameters (Frontend Redirect)
- **Success**: `GET /login/oauth/callback?token={enviora_jwt}`
- **Account Conflict**: `GET /login/oauth/callback?error=account_exists` (Password account exists with same email; auto-linking blocked)
- **User Cancelled / Error**: `GET /login/oauth/callback?error=oauth_denied`

---

## Organization Endpoints

All organization endpoints require `Authorization: Bearer {token}`. The user is taken from the token only.

### 1. Create Organization
`POST /api/v1/organizations`

Creates an organization and gives the caller an `ACTIVE` `OWNER` membership.

#### Request Body
```json
{ "name": "Acme Technologies" }
```

#### Response Body (201 Created)
```json
{
  "id": "7f1f3c52-3f0e-4a55-9d0c-0c8f8f6f2a10",
  "name": "Acme Technologies",
  "slug": "acme-technologies-12345678",
  "createdBy": "c56a4180-65aa-42ec-a945-5fd21dec0538",
  "createdAt": "2026-12-25T18:22:21Z"
}
```

### 2. List Organizations
`GET /api/v1/organizations`

Returns the organizations where the caller has an `ACTIVE` membership, sorted by name (case-insensitive). Returns `[]` if there are none.

#### Response Body (200 OK)
```json
[
  {
    "id": "7f1f3c52-3f0e-4a55-9d0c-0c8f8f6f2a10",
    "name": "Acme Technologies",
    "slug": "acme-technologies-12345678",
    "role": "OWNER",
    "createdAt": "2026-12-25T18:22:21Z"
  }
]
```

### 3. Get Organization
`GET /api/v1/organizations/{organizationId}`

Returns a single object in the same format as the list.

#### Error Responses
- `400 Bad Request`: `organizationId` is not a UUID.
- `401 Unauthorized`: Token missing, invalid or expired, or the user is not `ACTIVE`.
- `404 Not Found`: The organization does not exist, or the caller has no `ACTIVE` membership. The two cases are deliberately identical.

---

## Project Endpoints

All project endpoints require `Authorization: Bearer {token}`. Access depends on the caller's `ACTIVE` membership of the organization that owns the project:

| Action | `OWNER` | `ADMIN` | `MEMBER` | `VIEWER` |
|---|---|---|---|---|
| List and read projects and environments | Yes | Yes | Yes | Yes |
| Create and update projects | Yes | Yes | Yes | No |
| Archive and restore projects | Yes | Yes | No | No |

### 1. Create Project
`POST /api/v1/organizations/{organizationId}/projects`

Creates a project and its `Development`, `Staging` and `Production` environments in one transaction.

#### Request Body
```json
{ "name": "Storefront API", "description": "Public shop backend" }
```

#### Validation Rules
Values are trimmed first.
- `name`: Required, 2 to 100 characters, on a single line. Unique within the organization, ignoring case. Archived projects keep their name.
- `description`: Optional, at most 500 characters. A blank value is stored as `null`.

#### Response Body (201 Created)
```json
{
  "id": "8686a978-8bc0-4b40-8441-4b2cb4a1885a",
  "organizationId": "7f1f3c52-3f0e-4a55-9d0c-0c8f8f6f2a10",
  "organizationName": "Acme Technologies",
  "role": "OWNER",
  "name": "Storefront API",
  "slug": "storefront-api",
  "description": "Public shop backend",
  "status": "ACTIVE",
  "environments": [
    {
      "id": "0d0c1a52-5b0e-4a39-8a59-2f3a3f1f7c11",
      "name": "Development",
      "slug": "development",
      "displayOrder": 0,
      "createdAt": "2026-12-27T18:00:00Z"
    }
  ],
  "createdAt": "2026-12-27T18:00:00Z",
  "updatedAt": "2026-12-27T18:00:00Z"
}
```

The example shows one of the three environments. `role` is the caller's role in the organization. The slug is unique within the organization and never changes. If two names give the same slug, the later project gets a random suffix.

### 2. List Projects
`GET /api/v1/organizations/{organizationId}/projects?status=ACTIVE`

Returns an array of projects in the format above, sorted by name (case-insensitive). `status` is `ACTIVE` (default) or `ARCHIVED`.

### 3. Get Project
`GET /api/v1/projects/{projectId}`

### 4. Update Project
`PUT /api/v1/projects/{projectId}`

Takes the same body as creation and replaces both fields: leaving out `description` clears it. Archived projects cannot be updated.

### 5. Archive and Restore Project
`POST /api/v1/projects/{projectId}/archive`
`POST /api/v1/projects/{projectId}/restore`

Both take no body and return the project. Repeating a request has no further effect. There is no endpoint that deletes a project.

### 6. List and Get Environments
`GET /api/v1/projects/{projectId}/environments`
`GET /api/v1/projects/{projectId}/environments/{environmentId}`

The list is in display order. Environments cannot be added, changed or removed yet.

#### Error Responses (all project endpoints)
- `400 Bad Request`: Invalid body, `status` or UUID.
- `401 Unauthorized`: Token missing, invalid or expired, or the user is not `ACTIVE`.
- `403 Forbidden`: The caller is a member, but their role does not allow the action.
- `404 Not Found`: The organization, project or environment does not exist, or the caller has no `ACTIVE` membership. The two cases are deliberately identical.
- `409 Conflict`: The name is already in use in the organization, or the project is archived and cannot be updated.

---

## Secret Endpoints

All paths start with `/api/v1/projects/{projectId}/environments/{environmentId}/secrets` and require `Authorization: Bearer {token}`. The project, environment and secret must belong together.

| Action | `OWNER` | `ADMIN` | `MEMBER` | `VIEWER` |
|---|---|---|---|---|
| Read metadata and versions | Yes | Yes | Yes | Yes |
| Reveal a value | Yes | Yes | Yes | No |
| Create, change, archive, restore | Yes | Yes | No | No |

### 1. Create Secret
`POST /`

```json
{ "name": "STRIPE_SECRET_KEY", "description": "Payments", "value": "example-value" }
```

- `name`: Required, at most 100 characters. Starts with a letter or underscore, followed by letters, digits, `_`, `.` or `-`. Unique within the environment, ignoring case, also among archived secrets. It cannot be changed.
- `description`: Optional, at most 500 characters. Not encrypted.
- `value`: Required, at most 64 KB as UTF-8. Stored exactly as sent.

#### Response Body (201 Created)
```json
{
  "id": "1db7cc97-4e6c-43bc-99c2-7e26c454a998",
  "environmentId": "0d0c1a52-5b0e-4a39-8a59-2f3a3f1f7c11",
  "name": "STRIPE_SECRET_KEY",
  "description": "Payments",
  "status": "ACTIVE",
  "currentVersion": 1,
  "createdAt": "2026-12-28T18:00:00Z",
  "updatedAt": "2026-12-28T18:00:00Z",
  "archivedAt": null
}
```

### 2. List and Search Secrets
`GET /?status=ACTIVE&search=stripe`

Returns an array in the format above, sorted by name. `status` is `ACTIVE` (default) or `ARCHIVED`. `search` is optional and matches part of the name, ignoring case.

### 3. Get Secret
`GET /{secretId}`

### 4. Reveal Secret
`POST /{secretId}/reveal`

The only endpoint that returns a value. It takes no body, and every call is recorded. The response must not be cached.

```json
{ "versionNumber": 1, "value": "example-value" }
```

### 5. Change the Value
`POST /{secretId}/versions`

```json
{ "value": "new-value", "expectedVersion": 1 }
```

Adds a version and returns the secret (201 Created). `expectedVersion` is the version the caller believes is current.

### 6. List Versions
`GET /{secretId}/versions`

Newest first, without values. `createdBy` is the author's name.

```json
[{ "versionNumber": 1, "restoredFromVersion": null, "createdBy": "Alex Rivera", "createdAt": "2026-12-28T18:00:00Z" }]
```

### 7. Restore a Version
`POST /{secretId}/versions/{versionNumber}/restore`

```json
{ "expectedVersion": 3 }
```

Copies the older value into a new version and returns the secret (201 Created).

### 8. Archive and Restore Secret
`POST /{secretId}/archive`
`POST /{secretId}/restore`

Both take no body and return the secret. Repeating a request has no further effect. Secrets cannot be deleted.

#### Error Responses (all secret endpoints)
- `400`, `401`, `403` and `404`: As for projects. Error messages never repeat the value.
- `409 Conflict`: The name is in use, `expectedVersion` is outdated, the version to restore is already current, or the secret or its project is archived.
- `500 Internal Server Error`: Also returned if a stored value cannot be decrypted.
