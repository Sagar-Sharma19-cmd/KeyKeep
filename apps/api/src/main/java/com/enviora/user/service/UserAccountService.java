package com.enviora.user.service;

import com.enviora.user.entity.UserStatus;
import com.enviora.user.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
public class UserAccountService {

    private final UserRepository userRepository;

    public UserAccountService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    /**
     * Returns true only if the user still exists and is ACTIVE.
     */
    public boolean isActive(UUID userId) {
        return userRepository.existsByIdAndStatus(userId, UserStatus.ACTIVE);
    }
}
