package com.company.shop.orders.api.dto;

import com.company.shop.common.validation.ValidQuantity;
import jakarta.validation.constraints.NotNull;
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
public class OrderItemRequest {

    @NotNull(message = "ID товара обязателен")
    private UUID productId;

    @NotNull(message = "Количество обязательно")
    @ValidQuantity
    private BigDecimal quantity;
}
