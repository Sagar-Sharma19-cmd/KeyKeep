package com.enviora.secret.service;

import com.enviora.audit.entity.AuditAction;
import com.enviora.audit.entity.AuditLog;
import com.enviora.audit.service.AuditService;
import com.enviora.environment.service.EnvironmentService;
import com.enviora.organization.entity.MembershipRole;
import com.enviora.project.entity.ProjectStatus;
import com.enviora.project.service.ProjectAccessService;
import com.enviora.project.service.ProjectAccessService.ProjectAccess;
import com.enviora.secret.dto.CreateSecretRequest;
import com.enviora.secret.dto.CreateSecretVersionRequest;
import com.enviora.secret.dto.RevealedSecretResponse;
import com.enviora.secret.dto.SecretResponse;
import com.enviora.secret.dto.SecretValue;
import com.enviora.secret.dto.SecretVersionResponse;
import com.enviora.secret.encryption.SecretContext;
import com.enviora.secret.encryption.SecretEncryptionService;
import com.enviora.secret.entity.Secret;
import com.enviora.secret.entity.SecretStatus;
import com.enviora.secret.entity.SecretVersion;
import com.enviora.secret.repository.SecretRepository;
import com.enviora.secret.repository.SecretVersionRepository;
import com.enviora.shared.exception.ApiException;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.EnumSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;

/**
 * Secrets and their versions. Every method starts with {@link #requireScope}, which checks the
 * path from the user to the environment. Secrets are then only looked up inside that environment.
 */
@Service
@RequiredArgsConstructor
public class SecretService {

    private static final Set<MembershipRole> READERS = EnumSet.allOf(MembershipRole.class);
    private static final Set<MembershipRole> REVEALERS =
        EnumSet.of(MembershipRole.OWNER, MembershipRole.ADMIN, MembershipRole.MEMBER);
    private static final Set<MembershipRole> MANAGERS =
        EnumSet.of(MembershipRole.OWNER, MembershipRole.ADMIN);

    private final ProjectAccessService projectAccessService;
    private final EnvironmentService environmentService;
    private final SecretRepository secretRepository;
    private final SecretVersionRepository secretVersionRepository;
    private final SecretEncryptionService encryptionService;
    private final AuditService auditService;

    @Transactional
    public SecretResponse createSecret(UUID userId, UUID projectId, UUID environmentId, CreateSecretRequest request) {
        Scope scope = requireActiveScope(userId, projectId, environmentId, MANAGERS);
        requireAvailableName(environmentId, request.name());

        Secret secret = new Secret();
        secret.setEnvironmentId(environmentId);
        secret.setName(request.name());
        secret.setDescription(request.description());
        secret.setCurrentVersion(1);
        secret.setCreatedBy(userId);
        try {
            // Saved first, because the encryption is bound to the generated id.
            secretRepository.saveAndFlush(secret);
        } catch (DataIntegrityViolationException e) {
            // Two simultaneous requests can both pass the name check. The unique index then decides.
            throw nameTaken();
        }

        saveVersion(scope, secret, request.value(), null);
        audit(scope, secret, AuditAction.SECRET_CREATED);
        return toResponse(secret);
    }

    @Transactional(readOnly = true)
    public List<SecretResponse> listSecrets(
        UUID userId, UUID projectId, UUID environmentId, SecretStatus status, String search
    ) {
        requireScope(userId, projectId, environmentId, READERS);
        return secretRepository.search(environmentId, status, search.strip()).stream()
            .map(SecretService::toResponse)
            .toList();
    }

    @Transactional(readOnly = true)
    public SecretResponse getSecret(UUID userId, UUID projectId, UUID environmentId, UUID secretId) {
        requireScope(userId, projectId, environmentId, READERS);
        return toResponse(requireSecret(environmentId, secretId));
    }

    @Transactional(readOnly = true)
    public List<SecretVersionResponse> listVersions(UUID userId, UUID projectId, UUID environmentId, UUID secretId) {
        requireScope(userId, projectId, environmentId, READERS);
        return secretVersionRepository.findHistory(requireSecret(environmentId, secretId).getId());
    }

    /** Decrypts the current value. If the audit entry cannot be stored, the value is not returned. */
    @Transactional
    public RevealedSecretResponse revealSecret(UUID userId, UUID projectId, UUID environmentId, UUID secretId) {
        Scope scope = requireActiveScope(userId, projectId, environmentId, REVEALERS);
        Secret secret = requireSecret(environmentId, secretId);
        requireActive(secret);

        SecretValue value = decryptVersion(scope, secret, secret.getCurrentVersion());
        audit(scope, secret, AuditAction.SECRET_REVEALED);
        return new RevealedSecretResponse(secret.getCurrentVersion(), value);
    }

    @Transactional
    public SecretResponse createVersion(
        UUID userId, UUID projectId, UUID environmentId, UUID secretId, CreateSecretVersionRequest request
    ) {
        Scope scope = requireActiveScope(userId, projectId, environmentId, MANAGERS);
        Secret secret = lockForNewVersion(environmentId, secretId, request.expectedVersion());

        addVersion(scope, secret, request.value(), null);
        audit(scope, secret, AuditAction.SECRET_VERSION_CREATED);
        return toResponse(secret);
    }

    /** Copies an older value into a new version. The older version stays as it is. */
    @Transactional
    public SecretResponse restoreVersion(
        UUID userId, UUID projectId, UUID environmentId, UUID secretId, int versionNumber, int expectedVersion
    ) {
        Scope scope = requireActiveScope(userId, projectId, environmentId, MANAGERS);
        Secret secret = lockForNewVersion(environmentId, secretId, expectedVersion);
        if (versionNumber == secret.getCurrentVersion()) {
            throw new ApiException("This version is already the current one", HttpStatus.CONFLICT);
        }

        addVersion(scope, secret, decryptVersion(scope, secret, versionNumber), versionNumber);
        audit(scope, secret, AuditAction.SECRET_VERSION_RESTORED);
        return toResponse(secret);
    }

    /** Archives or restores a secret. Repeating the same change has no further effect. */
    @Transactional
    public SecretResponse changeStatus(
        UUID userId, UUID projectId, UUID environmentId, UUID secretId, SecretStatus status
    ) {
        Scope scope = requireActiveScope(userId, projectId, environmentId, MANAGERS);
        Secret secret = requireFound(secretRepository.findForUpdate(secretId, environmentId));

        if (secret.getStatus() != status) {
            boolean isArchiving = status == SecretStatus.ARCHIVED;
            secret.setStatus(status);
            secret.setArchivedAt(isArchiving ? Instant.now() : null);
            secretRepository.saveAndFlush(secret);
            audit(scope, secret, isArchiving ? AuditAction.SECRET_ARCHIVED : AuditAction.SECRET_RESTORED);
        }
        return toResponse(secret);
    }

    /** A verified path from the user to an environment. */
    private record Scope(UUID userId, UUID organizationId, UUID projectId, UUID environmentId) {
    }

    private Scope requireScope(UUID userId, UUID projectId, UUID environmentId, Set<MembershipRole> roles) {
        return toScope(userId, projectAccessService.requireAccess(userId, projectId, roles), environmentId);
    }

    /** For everything except reading metadata, which stays possible in archived projects. */
    private Scope requireActiveScope(UUID userId, UUID projectId, UUID environmentId, Set<MembershipRole> roles) {
        ProjectAccess access = projectAccessService.requireAccess(userId, projectId, roles);
        Scope scope = toScope(userId, access, environmentId);
        if (access.project().getStatus() == ProjectStatus.ARCHIVED) {
            throw new ApiException("Restore this project before using its secrets", HttpStatus.CONFLICT);
        }
        return scope;
    }

    private Scope toScope(UUID userId, ProjectAccess access, UUID environmentId) {
        UUID projectId = access.project().getId();
        // Gives 404 unless the environment belongs to the project.
        environmentService.getByProject(projectId, environmentId);
        return new Scope(userId, access.project().getOrganizationId(), projectId, environmentId);
    }

    private Secret requireSecret(UUID environmentId, UUID secretId) {
        return requireFound(secretRepository.findByIdAndEnvironmentId(secretId, environmentId));
    }

    private static Secret requireFound(Optional<Secret> secret) {
        return secret.orElseThrow(() -> new ApiException("Secret not found", HttpStatus.NOT_FOUND));
    }

    private static void requireActive(Secret secret) {
        if (secret.getStatus() == SecretStatus.ARCHIVED) {
            throw new ApiException("Restore this secret before using it", HttpStatus.CONFLICT);
        }
    }

    /** With the lock, only one of several simultaneous requests can see the version it expects. */
    private Secret lockForNewVersion(UUID environmentId, UUID secretId, int expectedVersion) {
        Secret secret = requireFound(secretRepository.findForUpdate(secretId, environmentId));
        requireActive(secret);
        if (secret.getCurrentVersion() != expectedVersion) {
            throw new ApiException(
                "This secret was changed in the meantime. Reload it and try again.", HttpStatus.CONFLICT);
        }
        return secret;
    }

    private void addVersion(Scope scope, Secret secret, SecretValue value, Integer restoredFromVersion) {
        secret.setCurrentVersion(secret.getCurrentVersion() + 1);
        secretRepository.saveAndFlush(secret);
        saveVersion(scope, secret, value, restoredFromVersion);
    }

    /** Encrypts the value as the secret's current version. */
    private void saveVersion(Scope scope, Secret secret, SecretValue value, Integer restoredFromVersion) {
        int versionNumber = secret.getCurrentVersion();
        secretVersionRepository.save(new SecretVersion(
            secret.getId(),
            versionNumber,
            encryptionService.encrypt(value, encryptionContext(scope, secret, versionNumber)),
            restoredFromVersion,
            scope.userId()
        ));
    }

    private SecretValue decryptVersion(Scope scope, Secret secret, int versionNumber) {
        SecretVersion version = secretVersionRepository.findBySecretIdAndVersionNumber(secret.getId(), versionNumber)
            .orElseThrow(() -> new ApiException("Version not found", HttpStatus.NOT_FOUND));
        return encryptionService.decrypt(version.encryptedValue(), encryptionContext(scope, secret, versionNumber));
    }

    private static SecretContext encryptionContext(Scope scope, Secret secret, int versionNumber) {
        return new SecretContext(
            scope.organizationId(), scope.projectId(), scope.environmentId(), secret.getId(), versionNumber);
    }

    private void requireAvailableName(UUID environmentId, String name) {
        secretRepository.findByName(environmentId, name).ifPresent(existing -> {
            throw existing.getStatus() == SecretStatus.ARCHIVED
                ? new ApiException(
                    "An archived secret already uses this name. Restore it or choose another name.",
                    HttpStatus.CONFLICT)
                : nameTaken();
        });
    }

    private static ApiException nameTaken() {
        return new ApiException("A secret with this name already exists in this environment", HttpStatus.CONFLICT);
    }

    private void audit(Scope scope, Secret secret, AuditAction action) {
        auditService.record(AuditLog.builder()
            .organizationId(scope.organizationId())
            .actorId(scope.userId())
            .action(action)
            .projectId(scope.projectId())
            .environmentId(scope.environmentId())
            .secretId(secret.getId())
            .versionNumber(secret.getCurrentVersion())
            .build());
    }

    private static SecretResponse toResponse(Secret secret) {
        return new SecretResponse(
            secret.getId(),
            secret.getEnvironmentId(),
            secret.getName(),
            secret.getDescription(),
            secret.getStatus(),
            secret.getCurrentVersion(),
            secret.getCreatedAt(),
            secret.getUpdatedAt(),
            secret.getArchivedAt()
        );
    }
}
