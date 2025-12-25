package com.company.shop.catalog.api.dto;

import com.company.shop.catalog.domain.UnitType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CategoryRequest {

    @NotBlank(message = "Название категории обязательно")
    @Size(max = 255, message = "Название не должно превышать 255 символов")
    private String name;

    @NotNull(message = "Единица измерения обязательна")
    private UnitType defaultUnit;

    @Size(max = 1000, message = "Описание не должно превышать 1000 символов")
    private String description;
}
