package com.company.shop.users.api.dto;

import com.company.shop.users.domain.Role;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserResponse {

    private UUID id;
    private String email;
    private String name;
    private String phone;
    private Role role;
    private boolean isActive;
    private LocalDateTime createdAt;
}
