package com.company.shop.catalog.api.dto;

import com.company.shop.catalog.domain.UnitType;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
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
public class ProductRequest {

    @NotBlank(message = "SKU обязателен")
    @Pattern(regexp = "^[A-Z0-9-]{3,50}$",
             message = "SKU должен содержать только A-Z, 0-9, - (от 3 до 50 символов)")
    private String sku;

    @NotBlank(message = "Название товара обязательно")
    @Size(max = 255, message = "Название не должно превышать 255 символов")
    private String name;

    @NotNull(message = "Категория обязательна")
    private UUID categoryId;

    private UnitType unit;

    @NotNull(message = "Цена обязательна")
    @DecimalMin(value = "0.00", message = "Цена не может быть отрицательной")
    @Digits(integer = 10, fraction = 2, message = "Некорректный формат цены")
    private BigDecimal price;

    @DecimalMin(value = "0.00", message = "Себестоимость не может быть отрицательной")
    @Digits(integer = 10, fraction = 2, message = "Некорректный формат себестоимости")
    private BigDecimal costPrice;

    @Size(max = 2000, message = "Описание не должно превышать 2000 символов")
    private String description;

    private List<String> images;

    @Builder.Default
    private boolean isActive = true;

    @NotNull(message = "Точка дозаказа обязательна")
    @DecimalMin(value = "0.000", message = "Точка дозаказа не может быть отрицательной")
    @Digits(integer = 10, fraction = 3, message = "Некорректный формат точки дозаказа")
    private BigDecimal reorderPoint;
}
