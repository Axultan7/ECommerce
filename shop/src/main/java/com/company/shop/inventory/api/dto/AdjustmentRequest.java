package com.company.shop.inventory.api.dto;

import com.company.shop.common.validation.ValidQuantity;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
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
public class AdjustmentRequest {

    @NotNull(message = "ID партии обязателен")
    private UUID lotId;

    @NotNull(message = "Новое количество обязательно")
    @ValidQuantity(allowZero = true)
    private BigDecimal newQuantity;

    @Size(max = 500, message = "Причина не должна превышать 500 символов")
    private String reason;
}
