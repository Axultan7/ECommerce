package com.company.shop.analytics.api.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TodayStatsResponse {

    private LocalDate date;
    private long paidOrdersCount;
    private BigDecimal soldUnits;
    private BigDecimal revenue;
}
