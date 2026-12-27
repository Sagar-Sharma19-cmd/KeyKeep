package com.enviora.project.repository;

import com.enviora.project.entity.Project;
import com.enviora.project.entity.ProjectStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ProjectRepository extends JpaRepository<Project, UUID> {

    @Query("""
        SELECT p FROM Project p
        WHERE p.organizationId = :organizationId AND p.status = :status
        ORDER BY LOWER(p.name), p.id
        """)
    List<Project> findAllByOrganization(
        @Param("organizationId") UUID organizationId,
        @Param("status") ProjectStatus status
    );

    /** Names are unique within an organization, ignoring case. */
    @Query("SELECT p FROM Project p WHERE p.organizationId = :organizationId AND LOWER(p.name) = LOWER(:name)")
    Optional<Project> findByName(@Param("organizationId") UUID organizationId, @Param("name") String name);

    boolean existsByOrganizationIdAndSlug(UUID organizationId, String slug);
}
