package com.company.shop.users.service;

import com.company.shop.common.exception.EntityNotFoundException;
import com.company.shop.users.api.dto.UserResponse;
import com.company.shop.users.domain.Role;
import com.company.shop.users.domain.User;
import com.company.shop.users.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public User findById(UUID id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("User", id));
    }

    @Transactional(readOnly = true)
    public User findByEmail(String email) {
        return userRepository.findByEmail(email.toLowerCase())
                .orElseThrow(() -> new EntityNotFoundException("User", "email", email));
    }

    @Transactional(readOnly = true)
    public User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new IllegalStateException("No authenticated user");
        }

        String email = authentication.getName();
        return findByEmail(email);
    }

    @Transactional(readOnly = true)
    public UserResponse getCurrentUserResponse() {
        return mapToResponse(getCurrentUser());
    }

    @Transactional(readOnly = true)
    public List<User> findByRole(Role role) {
        return userRepository.findByRole(role);
    }

    @Transactional(readOnly = true)
    public List<User> findByRoles(List<Role> roles) {
        return userRepository.findByRoleIn(roles);
    }

    @Transactional(readOnly = true)
    public List<User> findManagers() {
        return userRepository.findByRoleIn(List.of(Role.ADMIN, Role.MANAGER));
    }

    @Transactional
    public void deactivateUser(UUID userId) {
        User user = findById(userId);
        user.setActive(false);
        userRepository.save(user);
    }

    @Transactional
    public void activateUser(UUID userId) {
        User user = findById(userId);
        user.setActive(true);
        userRepository.save(user);
    }

    private UserResponse mapToResponse(User user) {
        return UserResponse.builder()
                .id(user.getId())
                .email(user.getEmail())
                .name(user.getName())
                .phone(user.getPhone())
                .role(user.getRole())
                .isActive(user.isActive())
                .createdAt(user.getCreatedAt())
                .build();
    }
}
