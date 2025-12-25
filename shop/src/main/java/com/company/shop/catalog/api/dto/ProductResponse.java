package com.company.shop.catalog.api.dto;

import com.company.shop.catalog.domain.UnitType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProductResponse {

    private UUID id;
    private String sku;
    private String name;
    private UUID categoryId;
    private String categoryName;
    private UnitType unit;
    private BigDecimal price;
    private BigDecimal costPrice;
    private String description;
    private List<String> images;
    private boolean isActive;
    private BigDecimal reorderPoint;
    private LocalDateTime createdAt;
}
