package com.enviora.user.repository;

import com.enviora.user.entity.User;
import com.enviora.user.entity.UserStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface UserRepository extends JpaRepository<User, UUID> {

    boolean existsByEmail(String email);

    boolean existsByIdAndStatus(UUID id, UserStatus status);

    Optional<User> findByEmail(String email);
}
