package com.enviora.secret.entity;

import com.enviora.secret.encryption.EncryptedValue;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.Immutable;

import java.time.Instant;
import java.util.UUID;

/** One encrypted value of a secret. Versions never change: a new value is a new version. */
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Entity
@Immutable
@Table(
    name = "secret_versions",
    uniqueConstraints = @UniqueConstraint(
        name = "uk_secret_versions_number",
        columnNames = {"secret_id", "version_number"}
    ),
    indexes = @Index(name = "idx_secret_versions_created_by", columnList = "created_by")
)
public class SecretVersion {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "secret_id", nullable = false)
    private UUID secretId;

    @Column(name = "version_number", nullable = false)
    private int versionNumber;

    // The largest value (64 KB) and the tag. The length only matters for H2.
    @Column(nullable = false, length = 64 * 1024 + 16)
    private byte[] ciphertext;

    @Column(nullable = false)
    private byte[] nonce;

    @Column(name = "encrypted_dek", nullable = false, length = 1024)
    private byte[] encryptedDek;

    @Column(name = "key_id", nullable = false)
    private String keyId;

    @Column(nullable = false, length = 30)
    private String algorithm;

    /** The version whose value was copied, or null for a new value. */
    @Column(name = "restored_from_version")
    private Integer restoredFromVersion;

    @Column(name = "created_by", nullable = false)
    private UUID createdBy;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    public SecretVersion(
        UUID secretId,
        int versionNumber,
        EncryptedValue value,
        Integer restoredFromVersion,
        UUID createdBy
    ) {
        this.secretId = secretId;
        this.versionNumber = versionNumber;
        this.ciphertext = value.ciphertext();
        this.nonce = value.nonce();
        this.encryptedDek = value.encryptedDek();
        this.keyId = value.keyId();
        this.algorithm = value.algorithm();
        this.restoredFromVersion = restoredFromVersion;
        this.createdBy = createdBy;
        this.createdAt = Instant.now();
    }

    public EncryptedValue encryptedValue() {
        return new EncryptedValue(ciphertext, nonce, encryptedDek, keyId, algorithm);
    }
}
