# Threat Model & Mitigation Matrix

| Threat | Risk Level | Mitigation Strategy |
| --- | --- | --- |
| Database Leak | Critical | Payload encrypted with envelope encryption using external KEK. |
| Man-In-The-Middle | High | Enforce TLS in transit, secure cookies for refresh tokens. |
| Log Exfiltration | High | Zero secret logging rule enforced by code review & automated linting. |
| Unauthorized Access | High | Server-side RBAC and mandatory token validation on every request. |

## Secret Values: What Is Covered

| Threat | Protection today | Remaining risk |
| --- | --- | --- |
| Stolen database or backup | Values are useless without the KEK. | Names, descriptions and value lengths are readable. |
| Database write access | Moved or altered ciphertext fails authentication. Triggers reject changes to versions and audit entries. | A database administrator can disable triggers, delete data, or make an older version the current one. |
| Stolen API host or process environment | None with the local key provider. | The KEK and all values are exposed. A key service would limit and record this. |
| Lost KEK | None. The operator must keep a backup. | All values are lost. |
| Stolen session token | Tokens expire after 15 minutes by default, and suspended users are refused at once. | Until then, everything the user's role allows. Tokens are in `localStorage`, so a script injection could read them. |
| Curious or careless member | Roles, one reveal at a time, and an audit entry for each. | There is no rate limit or alert for many reveals. |
