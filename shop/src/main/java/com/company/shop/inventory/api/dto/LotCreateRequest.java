package com.company.shop.inventory.api.dto;

import com.company.shop.common.validation.ValidQuantity;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LotCreateRequest {

    @NotNull(message = "ID товара обязателен")
    private UUID productId;

    @NotNull(message = "Количество обязательно")
    @ValidQuantity
    private BigDecimal quantity;

    @FutureOrPresent(message = "Срок годности должен быть в будущем или сегодня")
    private LocalDate expirationDate;

    private LocalDate manufacturedAt;

    @DecimalMin(value = "0.00", message = "Закупочная цена не может быть отрицательной")
    @Digits(integer = 10, fraction = 2, message = "Некорректный формат закупочной цены")
    private BigDecimal purchasePrice;

    @Size(max = 255, message = "Название поставщика не должно превышать 255 символов")
    private String supplier;
}
