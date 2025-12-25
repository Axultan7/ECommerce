package com.company.shop.analytics.api.dto;

import com.company.shop.catalog.domain.UnitType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReorderListResponse {

    private List<ReorderItem> items;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ReorderItem {
        private UUID productId;
        private String sku;
        private String name;
        private BigDecimal currentStock;
        private BigDecimal reorderPoint;
        private BigDecimal missingAmount;
        private UnitType unit;
    }
}
