package com.enviora.secret.repository;

import com.enviora.secret.entity.Secret;
import com.enviora.secret.entity.SecretStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface SecretRepository extends JpaRepository<Secret, UUID> {

    /** @param search part of the name, ignoring case; an empty string matches every secret */
    @Query("""
        SELECT s FROM Secret s
        WHERE s.environmentId = :environmentId AND s.status = :status
          AND LOCATE(LOWER(:search), LOWER(s.name)) > 0
        ORDER BY LOWER(s.name)
        """)
    List<Secret> search(
        @Param("environmentId") UUID environmentId,
        @Param("status") SecretStatus status,
        @Param("search") String search
    );

    Optional<Secret> findByIdAndEnvironmentId(UUID id, UUID environmentId);

    /** Makes other changes to the same secret wait until this transaction ends. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT s FROM Secret s WHERE s.id = :id AND s.environmentId = :environmentId")
    Optional<Secret> findForUpdate(@Param("id") UUID id, @Param("environmentId") UUID environmentId);

    /** Names are unique within an environment, ignoring case. */
    @Query("SELECT s FROM Secret s WHERE s.environmentId = :environmentId AND LOWER(s.name) = LOWER(:name)")
    Optional<Secret> findByName(@Param("environmentId") UUID environmentId, @Param("name") String name);
}
