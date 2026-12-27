package com.enviora.organization;

import com.enviora.organization.dto.CreateOrganizationRequest;
import com.enviora.organization.entity.Membership;
import com.enviora.organization.entity.MembershipRole;
import com.enviora.organization.entity.MembershipStatus;
import com.enviora.organization.entity.Organization;
import com.enviora.organization.repository.MembershipRepository;
import com.enviora.organization.repository.OrganizationRepository;
import com.enviora.organization.service.OrganizationService;
import com.enviora.user.entity.User;
import com.enviora.user.entity.UserStatus;
import com.enviora.user.repository.UserRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class OrganizationServiceTest {

    // Same pattern as the chk_organizations_slug constraint in V5.
    private static final String SLUG_PATTERN = "^[a-z0-9]+(-[a-z0-9]+)*$";

    @Mock
    private OrganizationRepository organizationRepository;

    @Mock
    private MembershipRepository membershipRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private OrganizationService organizationService;

    private final UUID userId = UUID.randomUUID();

    private String slugFor(String name) {
        User user = new User();
        user.setStatus(UserStatus.ACTIVE);
        when(userRepository.findById(userId)).thenReturn(Optional.of(user));
        when(organizationRepository.save(any(Organization.class))).thenAnswer(inv -> inv.getArgument(0));

        CreateOrganizationRequest request = new CreateOrganizationRequest();
        request.setName(name);
        return organizationService.createOrganization(request, userId).getSlug();
    }

    @Test
    @DisplayName("Ordinary names keep the existing slug format")
    void ordinaryName() {
        assertThat(slugFor("Acme Corp, Inc.")).matches("^acme-corp-inc-[0-9a-f]{8}$");
    }

    @Test
    @DisplayName("Names without usable characters fall back to 'organization'")
    void nonLatinName() {
        assertThat(slugFor("संगठन")).matches("^organization-[0-9a-f]{8}$");
    }

    @Test
    @DisplayName("Longest name that needs no truncation keeps its full base slug")
    void boundaryName() {
        assertThat(slugFor("a".repeat(91))).hasSize(100).startsWith("a".repeat(91) + "-");
    }

    @Test
    @DisplayName("100-character name produces a valid slug within the column limit")
    void maximumLengthName() {
        assertThat(slugFor("a".repeat(100))).hasSize(100).matches(SLUG_PATTERN);
    }

    @Test
    @DisplayName("Truncating on a hyphen does not produce a double hyphen")
    void truncationOnHyphen() {
        String slug = slugFor("a".repeat(90) + " bbbbbbbbb");

        assertThat(slug).hasSize(99).matches(SLUG_PATTERN);
    }

    @Test
    @DisplayName("Creator receives an ACTIVE OWNER membership")
    void creatorBecomesOwner() {
        slugFor("Acme");

        ArgumentCaptor<Membership> captor = ArgumentCaptor.forClass(Membership.class);
        verify(membershipRepository).save(captor.capture());
        assertThat(captor.getValue().getUserId()).isEqualTo(userId);
        assertThat(captor.getValue().getRole()).isEqualTo(MembershipRole.OWNER);
        assertThat(captor.getValue().getStatus()).isEqualTo(MembershipStatus.ACTIVE);
    }
}
