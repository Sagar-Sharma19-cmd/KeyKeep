package com.enviora.secret.controller;

import com.enviora.secret.dto.CreateSecretRequest;
import com.enviora.secret.dto.CreateSecretVersionRequest;
import com.enviora.secret.dto.RestoreSecretVersionRequest;
import com.enviora.secret.dto.RevealedSecretResponse;
import com.enviora.secret.dto.SecretResponse;
import com.enviora.secret.dto.SecretVersionResponse;
import com.enviora.secret.entity.SecretStatus;
import com.enviora.secret.service.SecretService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/projects/{projectId}/environments/{environmentId}/secrets")
@RequiredArgsConstructor
public class SecretController {

    private final SecretService secretService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public SecretResponse createSecret(
        @PathVariable("projectId") UUID projectId,
        @PathVariable("environmentId") UUID environmentId,
        @Valid @RequestBody CreateSecretRequest request,
        Authentication authentication
    ) {
        return secretService.createSecret(currentUserId(authentication), projectId, environmentId, request);
    }

    @GetMapping
    public List<SecretResponse> listSecrets(
        @PathVariable("projectId") UUID projectId,
        @PathVariable("environmentId") UUID environmentId,
        @RequestParam(name = "status", defaultValue = "ACTIVE") SecretStatus status,
        @RequestParam(name = "search", defaultValue = "") String search,
        Authentication authentication
    ) {
        return secretService.listSecrets(currentUserId(authentication), projectId, environmentId, status, search);
    }

    @GetMapping("/{secretId}")
    public SecretResponse getSecret(
        @PathVariable("projectId") UUID projectId,
        @PathVariable("environmentId") UUID environmentId,
        @PathVariable("secretId") UUID secretId,
        Authentication authentication
    ) {
        return secretService.getSecret(currentUserId(authentication), projectId, environmentId, secretId);
    }

    /** POST, because every call is recorded and the response must never be cached. */
    @PostMapping("/{secretId}/reveal")
    public RevealedSecretResponse revealSecret(
        @PathVariable("projectId") UUID projectId,
        @PathVariable("environmentId") UUID environmentId,
        @PathVariable("secretId") UUID secretId,
        Authentication authentication
    ) {
        return secretService.revealSecret(currentUserId(authentication), projectId, environmentId, secretId);
    }

    @GetMapping("/{secretId}/versions")
    public List<SecretVersionResponse> listVersions(
        @PathVariable("projectId") UUID projectId,
        @PathVariable("environmentId") UUID environmentId,
        @PathVariable("secretId") UUID secretId,
        Authentication authentication
    ) {
        return secretService.listVersions(currentUserId(authentication), projectId, environmentId, secretId);
    }

    @PostMapping("/{secretId}/versions")
    @ResponseStatus(HttpStatus.CREATED)
    public SecretResponse createVersion(
        @PathVariable("projectId") UUID projectId,
        @PathVariable("environmentId") UUID environmentId,
        @PathVariable("secretId") UUID secretId,
        @Valid @RequestBody CreateSecretVersionRequest request,
        Authentication authentication
    ) {
        return secretService.createVersion(
            currentUserId(authentication), projectId, environmentId, secretId, request);
    }

    @PostMapping("/{secretId}/versions/{versionNumber}/restore")
    @ResponseStatus(HttpStatus.CREATED)
    public SecretResponse restoreVersion(
        @PathVariable("projectId") UUID projectId,
        @PathVariable("environmentId") UUID environmentId,
        @PathVariable("secretId") UUID secretId,
        @PathVariable("versionNumber") int versionNumber,
        @Valid @RequestBody RestoreSecretVersionRequest request,
        Authentication authentication
    ) {
        return secretService.restoreVersion(currentUserId(authentication), projectId, environmentId, secretId,
            versionNumber, request.expectedVersion());
    }

    @PostMapping("/{secretId}/archive")
    public SecretResponse archiveSecret(
        @PathVariable("projectId") UUID projectId,
        @PathVariable("environmentId") UUID environmentId,
        @PathVariable("secretId") UUID secretId,
        Authentication authentication
    ) {
        return secretService.changeStatus(
            currentUserId(authentication), projectId, environmentId, secretId, SecretStatus.ARCHIVED);
    }

    @PostMapping("/{secretId}/restore")
    public SecretResponse restoreSecret(
        @PathVariable("projectId") UUID projectId,
        @PathVariable("environmentId") UUID environmentId,
        @PathVariable("secretId") UUID secretId,
        Authentication authentication
    ) {
        return secretService.changeStatus(
            currentUserId(authentication), projectId, environmentId, secretId, SecretStatus.ACTIVE);
    }

    private static UUID currentUserId(Authentication authentication) {
        return UUID.fromString(authentication.getName());
    }
}
