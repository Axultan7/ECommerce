package com.company.shop.catalog.api.dto;

import com.company.shop.catalog.domain.UnitType;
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
public class CategoryResponse {

    private UUID id;
    private String name;
    private UnitType defaultUnit;
    private String description;
    private LocalDateTime createdAt;
}
