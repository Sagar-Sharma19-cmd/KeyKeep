package com.enviora.secret.repository;

import com.enviora.secret.dto.SecretVersionResponse;
import com.enviora.secret.entity.SecretVersion;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

/** Versions can only be added, so there are no methods that change or delete them. */
public interface SecretVersionRepository extends Repository<SecretVersion, UUID> {

    SecretVersion save(SecretVersion version);

    Optional<SecretVersion> findBySecretIdAndVersionNumber(UUID secretId, int versionNumber);

    /** The history without encrypted data, newest first. */
    @Query("""
        SELECT new com.enviora.secret.dto.SecretVersionResponse(
            v.versionNumber, v.restoredFromVersion, u.name, v.createdAt)
        FROM SecretVersion v
        JOIN User u ON u.id = v.createdBy
        WHERE v.secretId = :secretId
        ORDER BY v.versionNumber DESC
        """)
    List<SecretVersionResponse> findHistory(@Param("secretId") UUID secretId);
}
