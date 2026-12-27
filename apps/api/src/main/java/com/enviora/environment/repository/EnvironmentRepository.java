package com.enviora.environment.repository;

import com.enviora.environment.entity.Environment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface EnvironmentRepository extends JpaRepository<Environment, UUID> {

    List<Environment> findAllByProjectIdInOrderByDisplayOrder(Collection<UUID> projectIds);

    Optional<Environment> findByIdAndProjectId(UUID id, UUID projectId);
}
