package com.enviora.environment.service;

import com.enviora.environment.dto.EnvironmentResponse;
import com.enviora.environment.entity.Environment;
import com.enviora.environment.repository.EnvironmentRepository;
import com.enviora.shared.exception.ApiException;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collection;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;
import java.util.stream.IntStream;

/**
 * Manages the environments of projects. It does not check permissions: callers must first
 * confirm that the user may access the project.
 */
@Service
@RequiredArgsConstructor
public class EnvironmentService {

    /** In display order. Slugs are the lowercase names. */
    private static final List<String> DEFAULT_NAMES = List.of("Development", "Staging", "Production");

    private final EnvironmentRepository environmentRepository;

    /** Runs only inside the transaction that creates the project, so neither exists without the other. */
    @Transactional(propagation = Propagation.MANDATORY)
    public List<EnvironmentResponse> createDefaults(UUID projectId) {
        List<Environment> environments = IntStream.range(0, DEFAULT_NAMES.size())
            .mapToObj(order -> defaultEnvironment(projectId, order))
            .toList();

        return environmentRepository.saveAllAndFlush(environments).stream()
            .map(EnvironmentService::toResponse)
            .toList();
    }

    /** Environments by project id, each list in display order. */
    @Transactional(readOnly = true)
    public Map<UUID, List<EnvironmentResponse>> findByProjects(Collection<UUID> projectIds) {
        return environmentRepository.findAllByProjectIdInOrderByDisplayOrder(projectIds).stream()
            .collect(Collectors.groupingBy(
                Environment::getProjectId,
                Collectors.mapping(EnvironmentService::toResponse, Collectors.toList())
            ));
    }

    @Transactional(readOnly = true)
    public List<EnvironmentResponse> findByProject(UUID projectId) {
        return findByProjects(List.of(projectId)).getOrDefault(projectId, List.of());
    }

    @Transactional(readOnly = true)
    public EnvironmentResponse getByProject(UUID projectId, UUID environmentId) {
        return environmentRepository.findByIdAndProjectId(environmentId, projectId)
            .map(EnvironmentService::toResponse)
            .orElseThrow(() -> new ApiException("Environment not found", HttpStatus.NOT_FOUND));
    }

    private static Environment defaultEnvironment(UUID projectId, int order) {
        String name = DEFAULT_NAMES.get(order);

        Environment environment = new Environment();
        environment.setProjectId(projectId);
        environment.setName(name);
        environment.setSlug(name.toLowerCase(Locale.ROOT));
        environment.setDisplayOrder(order);
        return environment;
    }

    private static EnvironmentResponse toResponse(Environment environment) {
        return new EnvironmentResponse(
            environment.getId(),
            environment.getName(),
            environment.getSlug(),
            environment.getDisplayOrder(),
            environment.getCreatedAt()
        );
    }
}
