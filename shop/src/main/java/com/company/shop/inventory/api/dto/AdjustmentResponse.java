package com.company.shop.inventory.api.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdjustmentResponse {

    private UUID lotId;
    private BigDecimal previousQuantity;
    private BigDecimal newQuantity;
    private BigDecimal adjustment;
}
