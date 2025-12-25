package com.company.shop.orders.domain;

public enum OrderStatus {
    DRAFT,      // Черновик (корзина)
    PAID,       // Оплачен
    SHIPPED,    // Отправлен
    CANCELLED   // Отменён
}
