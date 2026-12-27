
package com.enviora.organization.repository;

import com.enviora.organization.entity.Membership;
import com.enviora.organization.entity.MembershipStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface MembershipRepository
    extends JpaRepository<Membership, UUID> {

    boolean existsByUserIdAndOrganizationId(
        UUID userId,
        UUID organizationId
    );

    Optional<Membership> findByUserIdAndOrganizationId(
        UUID userId,
        UUID organizationId
    );

    List<Membership> findAllByUserIdAndStatus(
        UUID userId,
        MembershipStatus status
    );

    List<Membership> findAllByOrganizationIdAndStatus(
        UUID organizationId,
        MembershipStatus status
    );

    boolean existsByUserIdAndOrganizationIdAndStatus(
        UUID userId,
        UUID organizationId,
        MembershipStatus status
    );

    @Query("""
        SELECT new com.enviora.organization.repository.OrganizationAccess(o, m)
        FROM Membership m
        JOIN Organization o ON o.id = m.organizationId
        WHERE m.userId = :userId AND m.status = :status
        ORDER BY LOWER(o.name), o.id
        """)
    List<OrganizationAccess> findAllAccess(
        @Param("userId") UUID userId,
        @Param("status") MembershipStatus status
    );

    @Query("""
        SELECT new com.enviora.organization.repository.OrganizationAccess(o, m)
        FROM Membership m
        JOIN Organization o ON o.id = m.organizationId
        WHERE m.userId = :userId AND o.id = :organizationId AND m.status = :status
        """)
    Optional<OrganizationAccess> findAccess(
        @Param("userId") UUID userId,
        @Param("organizationId") UUID organizationId,
        @Param("status") MembershipStatus status
    );
}
