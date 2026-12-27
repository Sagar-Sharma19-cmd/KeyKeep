
package com.enviora.organization.service;

import com.enviora.organization.dto.CreateOrganizationRequest;
import com.enviora.organization.dto.OrganizationResponse;
import com.enviora.organization.dto.OrganizationSummaryResponse;
import com.enviora.organization.entity.Membership;
import com.enviora.organization.entity.MembershipRole;
import com.enviora.organization.entity.MembershipStatus;
import com.enviora.organization.entity.Organization;
import com.enviora.organization.repository.MembershipRepository;
import com.enviora.organization.repository.OrganizationAccess;
import com.enviora.organization.repository.OrganizationRepository;
import com.enviora.shared.exception.ApiException;
import com.enviora.user.entity.User;
import com.enviora.user.entity.UserStatus;
import com.enviora.user.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Service
public class OrganizationService {

    // organizations.slug is VARCHAR(100): base + "-" + 8-character suffix.
    private static final int MAX_SLUG_LENGTH = 100;
    private static final int SLUG_SUFFIX_LENGTH = 8;
    private static final int MAX_BASE_SLUG_LENGTH = MAX_SLUG_LENGTH - SLUG_SUFFIX_LENGTH - 1;

    private final OrganizationRepository organizationRepository;
    private final MembershipRepository membershipRepository;
    private final UserRepository userRepository;
    private final OrganizationAccessService organizationAccessService;

    public OrganizationService(
        OrganizationRepository organizationRepository,
        MembershipRepository membershipRepository,
        UserRepository userRepository,
        OrganizationAccessService organizationAccessService
    ) {
        this.organizationRepository = organizationRepository;
        this.membershipRepository = membershipRepository;
        this.userRepository = userRepository;
        this.organizationAccessService = organizationAccessService;
    }

    @Transactional
    public OrganizationResponse createOrganization(
        CreateOrganizationRequest request,
        UUID userId
    ) {
        // 1. Verify that the authenticated user exists and is active.
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ApiException(
                "User account not found",
                HttpStatus.UNAUTHORIZED
            ));

        if (user.getStatus() != UserStatus.ACTIVE) {
            throw new ApiException(
                "Your account is not active",
                HttpStatus.FORBIDDEN
            );
        }

        // 2. Normalize the organization name.
        String name = request.getName().trim();

        // 3. Generate a URL-friendly, practically unique slug.
        String slug = generateSlug(name);

        // 4. Create and persist the organization.
        Organization organization = new Organization();
        organization.setName(name);
        organization.setSlug(slug);
        organization.setCreatedBy(userId);

        Organization savedOrganization =
            organizationRepository.save(organization);

        // 5. Automatically make the creator the OWNER.
        Membership membership = new Membership();
        membership.setUserId(userId);
        membership.setOrganizationId(savedOrganization.getId());
        membership.setRole(MembershipRole.OWNER);
        membership.setStatus(MembershipStatus.ACTIVE);

        membershipRepository.save(membership);

        // 6. Return the organization response.
        return new OrganizationResponse(
            savedOrganization.getId(),
            savedOrganization.getName(),
            savedOrganization.getSlug(),
            savedOrganization.getCreatedBy(),
            savedOrganization.getCreatedAt()
        );
    }

    public List<OrganizationSummaryResponse> listOrganizations(UUID userId) {
        return organizationAccessService.findActiveAccess(userId).stream()
            .map(this::toSummary)
            .toList();
    }

    public OrganizationSummaryResponse getOrganization(UUID userId, UUID organizationId) {
        return toSummary(organizationAccessService.requireActiveMembership(userId, organizationId));
    }

    private OrganizationSummaryResponse toSummary(OrganizationAccess access) {
        Organization organization = access.organization();

        return new OrganizationSummaryResponse(
            organization.getId(),
            organization.getName(),
            organization.getSlug(),
            access.membership().getRole(),
            organization.getCreatedAt()
        );
    }

    private String generateSlug(String name) {
        String baseSlug = name.toLowerCase(Locale.ROOT)
            .replaceAll("[^a-z0-9]+", "-")
            .replaceAll("^-|-$", "");

        if (baseSlug.length() > MAX_BASE_SLUG_LENGTH) {
            // The cut can land on a hyphen, which would produce "--" and break the slug format.
            baseSlug = baseSlug.substring(0, MAX_BASE_SLUG_LENGTH).replaceAll("-$", "");
        }

        if (baseSlug.isBlank()) {
            baseSlug = "organization";
        }

        // The random suffix avoids ordinary name collisions.
        String uniqueSuffix = UUID.randomUUID()
            .toString()
            .substring(0, SLUG_SUFFIX_LENGTH);

        return baseSlug + "-" + uniqueSuffix;
    }
}
