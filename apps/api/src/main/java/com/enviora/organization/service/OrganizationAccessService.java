package com.enviora.organization.service;

import com.enviora.organization.entity.MembershipRole;
import com.enviora.organization.entity.MembershipStatus;
import com.enviora.organization.repository.MembershipRepository;
import com.enviora.organization.repository.OrganizationAccess;
import com.enviora.shared.exception.ApiException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;

/**
 * The single place that decides whether a user may access an organization.
 * Every organization-scoped feature must call it before reading or changing data.
 */
@Service
public class OrganizationAccessService {

    private final MembershipRepository membershipRepository;

    public OrganizationAccessService(MembershipRepository membershipRepository) {
        this.membershipRepository = membershipRepository;
    }

    @Transactional(readOnly = true)
    public List<OrganizationAccess> findActiveAccess(UUID userId) {
        return membershipRepository.findAllAccess(userId, MembershipStatus.ACTIVE);
    }

    /**
     * Returns the organization and the caller's membership. Unknown organizations and
     * organizations the user cannot access give the same 404, so neither reveals the other.
     */
    @Transactional(readOnly = true)
    public OrganizationAccess requireActiveMembership(UUID userId, UUID organizationId) {
        return findActiveMembership(userId, organizationId)
            .orElseThrow(() -> new ApiException("Organization not found", HttpStatus.NOT_FOUND));
    }

    /** For features that answer with their own "not found" message. */
    @Transactional(readOnly = true)
    public Optional<OrganizationAccess> findActiveMembership(UUID userId, UUID organizationId) {
        return membershipRepository.findAccess(userId, organizationId, MembershipStatus.ACTIVE);
    }

    /** Like {@link #requireActiveMembership}, but members without one of the roles get 403. */
    @Transactional(readOnly = true)
    public OrganizationAccess requireRole(UUID userId, UUID organizationId, Set<MembershipRole> roles) {
        OrganizationAccess access = requireActiveMembership(userId, organizationId);
        requireRole(access, roles);
        return access;
    }

    /** Checks the role of a membership that was already loaded. */
    public void requireRole(OrganizationAccess access, Set<MembershipRole> roles) {
        if (!roles.contains(access.membership().getRole())) {
            throw new ApiException("Your role in this organization does not allow this", HttpStatus.FORBIDDEN);
        }
    }
}
