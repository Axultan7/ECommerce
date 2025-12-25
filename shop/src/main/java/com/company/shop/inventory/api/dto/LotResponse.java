package com.company.shop.inventory.api.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LotResponse {

    private UUID id;
    private UUID productId;
    private String productName;
    private String productSku;
    private BigDecimal quantityAvailable;
    private LocalDate expirationDate;
    private LocalDate manufacturedAt;
    private BigDecimal purchasePrice;
    private String supplier;
    private LocalDateTime createdAt;
    private boolean expired;
    private boolean expiringSoon;
}
