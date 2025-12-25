package com.company.shop.notifications.domain;

public enum NotificationType {
    EXPIRING_SOON,  // Скоро истекает срок годности
    EXPIRED,        // Срок годности истёк
    LOW_STOCK       // Низкий остаток
}
