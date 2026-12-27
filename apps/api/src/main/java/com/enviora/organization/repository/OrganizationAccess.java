package com.enviora.organization.repository;

import com.enviora.organization.entity.Membership;
import com.enviora.organization.entity.Organization;

/**
 * An organization together with the membership that grants a user access to it.
 */
public record OrganizationAccess(Organization organization, Membership membership) {
}
