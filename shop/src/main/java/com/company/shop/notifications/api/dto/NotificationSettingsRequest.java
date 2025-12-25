package com.company.shop.notifications.api.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class NotificationSettingsRequest {

    @NotNull(message = "Количество дней обязательно")
    @Min(value = 1, message = "Минимум 1 день")
    @Max(value = 90, message = "Максимум 90 дней")
    private Integer daysBeforeExpiration;

    @NotNull(message = "Параметр enabled обязателен")
    private Boolean enabled;

    private String channel;
}
