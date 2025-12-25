package com.company.shop.orders.api.dto;

import com.company.shop.orders.domain.OrderStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OrderSummaryResponse {

    private UUID id;
    private OrderStatus status;
    private BigDecimal totalAmount;
    private int itemsCount;
    private LocalDateTime createdAt;
    private LocalDateTime paidAt;
}
