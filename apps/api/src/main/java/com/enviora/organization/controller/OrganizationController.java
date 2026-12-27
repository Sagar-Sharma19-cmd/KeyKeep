
package com.enviora.organization.controller;

import com.enviora.organization.dto.CreateOrganizationRequest;
import com.enviora.organization.dto.OrganizationResponse;
import com.enviora.organization.dto.OrganizationSummaryResponse;
import com.enviora.organization.service.OrganizationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/organizations")
public class OrganizationController {

    private final OrganizationService organizationService;

    public OrganizationController(
        OrganizationService organizationService
    ) {
        this.organizationService = organizationService;
    }

    @PostMapping
    public ResponseEntity<OrganizationResponse> createOrganization(
        @Valid @RequestBody CreateOrganizationRequest request,
        Authentication authentication
    ) {
        UUID userId = currentUserId(authentication);

        OrganizationResponse response =
            organizationService.createOrganization(request, userId);

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    public List<OrganizationSummaryResponse> listOrganizations(Authentication authentication) {
        return organizationService.listOrganizations(currentUserId(authentication));
    }

    @GetMapping("/{organizationId}")
    public OrganizationSummaryResponse getOrganization(
        @PathVariable("organizationId") UUID organizationId,
        Authentication authentication
    ) {
        return organizationService.getOrganization(currentUserId(authentication), organizationId);
    }

    private UUID currentUserId(Authentication authentication) {
        return UUID.fromString(authentication.getName());
    }
}
