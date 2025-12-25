package com.company.shop.analytics.api.dto;

import com.company.shop.catalog.domain.UnitType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TopProductsResponse {

    private Period period;
    private List<TopProduct> products;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Period {
        private LocalDate from;
        private LocalDate to;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TopProduct {
        private int rank;
        private UUID productId;
        private String sku;
        private String name;
        private BigDecimal soldQuantity;
        private BigDecimal revenue;
        private UnitType unit;
    }
}
