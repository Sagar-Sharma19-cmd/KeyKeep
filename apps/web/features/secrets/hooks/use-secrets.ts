"use client";

import { skipToken, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  changeSecretStatus,
  fetchSecret,
  fetchSecrets,
  fetchSecretVersions,
  restoreSecretVersion,
} from "@/features/secrets/api/secrets-api";
import type { EnvironmentPath, Secret, SecretStatus } from "@/features/secrets/types";

const environmentKey = ({ projectId, environmentId }: EnvironmentPath) =>
  ["secrets", projectId, environmentId] as const;
const secretKey = (path: EnvironmentPath, secretId: string | null) =>
  [...environmentKey(path), "detail", secretId] as const;

// Colleagues can change secrets too, so check again when the user returns to the tab.
const FRESHNESS = { staleTime: 1000 * 30, refetchOnWindowFocus: true };

export function useSecrets(path: EnvironmentPath, status: SecretStatus, search: string) {
  return useQuery({
    queryKey: [...environmentKey(path), "list", status, search],
    queryFn: ({ signal }) => fetchSecrets(path, status, search, signal),
    // While typing, the previous matches stay visible instead of flashing a skeleton.
    placeholderData: (previous, query) => (query?.queryKey[4] === status ? previous : undefined),
    ...FRESHNESS,
  });
}

/** Loads nothing while `secretId` is null. */
export function useSecret(path: EnvironmentPath, secretId: string | null) {
  return useQuery({
    queryKey: secretKey(path, secretId),
    queryFn: secretId ? ({ signal }) => fetchSecret(path, secretId, signal) : skipToken,
    ...FRESHNESS,
  });
}

export function useSecretVersions(path: EnvironmentPath, secretId: string) {
  return useQuery({
    queryKey: [...environmentKey(path), "versions", secretId],
    queryFn: ({ signal }) => fetchSecretVersions(path, secretId, signal),
    ...FRESHNESS,
  });
}

export function useSecretCache(path: EnvironmentPath) {
  const queryClient = useQueryClient();
  const refresh = () => queryClient.invalidateQueries({ queryKey: environmentKey(path) });

  return {
    /** Shows a changed secret at once, then reloads the lists and the history. */
    store: (secret: Secret) => {
      queryClient.setQueryData(secretKey(path, secret.id), secret);
      return refresh();
    },
    refresh,
  };
}

export function useChangeSecretStatus(path: EnvironmentPath, secretId: string) {
  const { store, refresh } = useSecretCache(path);
  return useMutation({
    mutationFn: (status: SecretStatus) => changeSecretStatus(path, secretId, status),
    onSuccess: store,
    onError: refresh,
  });
}

export function useRestoreSecretVersion(path: EnvironmentPath, secretId: string) {
  const { store, refresh } = useSecretCache(path);
  return useMutation({
    mutationFn: ({ versionNumber, expectedVersion }: { versionNumber: number; expectedVersion: number }) =>
      restoreSecretVersion(path, secretId, versionNumber, expectedVersion),
    onSuccess: store,
    // Usually someone else changed the secret, so show its current state.
    onError: refresh,
  });
}
