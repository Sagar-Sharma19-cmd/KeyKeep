import { apiClient } from "@/lib/api/api-client";
import type { EnvironmentPath, RevealedSecret, Secret, SecretStatus, SecretVersion } from "@/features/secrets/types";

const secretsPath = ({ projectId, environmentId }: EnvironmentPath) =>
  `/projects/${encodeURIComponent(projectId)}/environments/${encodeURIComponent(environmentId)}/secrets`;
const secretPath = (path: EnvironmentPath, secretId: string) =>
  `${secretsPath(path)}/${encodeURIComponent(secretId)}`;
const post = (body: object) => ({ method: "POST", body: JSON.stringify(body) });

export function fetchSecrets(path: EnvironmentPath, status: SecretStatus, search: string, signal?: AbortSignal) {
  const query = new URLSearchParams({ status, search });
  return apiClient<Secret[]>(`${secretsPath(path)}?${query}`, { signal });
}

export function fetchSecret(path: EnvironmentPath, secretId: string, signal?: AbortSignal) {
  return apiClient<Secret>(secretPath(path, secretId), { signal });
}

export function fetchSecretVersions(path: EnvironmentPath, secretId: string, signal?: AbortSignal) {
  return apiClient<SecretVersion[]>(`${secretPath(path, secretId)}/versions`, { signal });
}

/*
 * The next three functions carry secret values. Call them directly, never through useQuery or
 * useMutation, because TanStack Query keeps results and arguments in its cache.
 */

export function revealSecret(path: EnvironmentPath, secretId: string) {
  return apiClient<RevealedSecret>(`${secretPath(path, secretId)}/reveal`, { method: "POST", cache: "no-store" });
}

export function createSecret(path: EnvironmentPath, fields: { name: string; description: string; value: string }) {
  return apiClient<Secret>(secretsPath(path), post(fields));
}

export function createSecretVersion(
  path: EnvironmentPath,
  secretId: string,
  fields: { value: string; expectedVersion: number }
) {
  return apiClient<Secret>(`${secretPath(path, secretId)}/versions`, post(fields));
}

export function restoreSecretVersion(
  path: EnvironmentPath,
  secretId: string,
  versionNumber: number,
  expectedVersion: number
) {
  return apiClient<Secret>(
    `${secretPath(path, secretId)}/versions/${versionNumber}/restore`,
    post({ expectedVersion })
  );
}

export function changeSecretStatus(path: EnvironmentPath, secretId: string, status: SecretStatus) {
  const action = status === "ARCHIVED" ? "archive" : "restore";
  return apiClient<Secret>(`${secretPath(path, secretId)}/${action}`, { method: "POST" });
}
