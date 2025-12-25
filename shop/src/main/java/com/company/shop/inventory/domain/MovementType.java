package com.company.shop.inventory.domain;

public enum MovementType {
    IN,         // Приход товара
    OUT,        // Расход (продажа)
    ADJUSTMENT, // Корректировка (инвентаризация)
    RETURN      // Возврат от покупателя
}
