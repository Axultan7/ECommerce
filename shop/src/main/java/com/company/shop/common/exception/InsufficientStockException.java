package com.company.shop.common.exception;

import java.math.BigDecimal;
import java.util.UUID;

public class InsufficientStockException extends BusinessException {

    public InsufficientStockException(UUID productId, String productName,
                                       BigDecimal requested, BigDecimal available) {
        super("INSUFFICIENT_STOCK",
              String.format("Недостаточно остатков для товара '%s'. " +
                            "Запрошено: %s, доступно: %s",
                            productName, requested, available));
    }

    public InsufficientStockException(String productName, BigDecimal requested, BigDecimal available) {
        super("INSUFFICIENT_STOCK",
              String.format("Недостаточно остатков для товара '%s'. " +
                            "Запрошено: %s, доступно: %s",
                            productName, requested, available));
    }
}
