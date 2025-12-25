package com.company.shop.inventory.api.dto;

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
public class ProductStockResponse {

    private UUID productId;
    private String productName;
    private String productSku;
    private UnitType unit;
    private BigDecimal totalStock;
    private List<LotSummary> lots;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class LotSummary {
        private UUID lotId;
        private BigDecimal quantity;
        private java.time.LocalDate expirationDate;
        private boolean expired;
        private boolean expiringSoon;
    }
}
