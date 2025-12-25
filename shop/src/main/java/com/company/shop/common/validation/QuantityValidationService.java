package com.company.shop.common.validation;

import com.company.shop.catalog.domain.UnitType;
import com.company.shop.common.exception.BusinessException;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;

@Service
public class QuantityValidationService {

    private static final int MAX_SCALE_KG = 3;

    public void validateQuantity(BigDecimal quantity, UnitType unit) {
        if (quantity == null) {
            throw new BusinessException("INVALID_QUANTITY", "Количество не указано");
        }

        if (quantity.compareTo(BigDecimal.ZERO) <= 0) {
            throw new BusinessException("INVALID_QUANTITY", "Количество должно быть больше 0");
        }

        if (unit == UnitType.PCS) {
            validatePcsQuantity(quantity);
        } else if (unit == UnitType.KG) {
            validateKgQuantity(quantity);
        }
    }

    public void validateQuantityAllowZero(BigDecimal quantity, UnitType unit) {
        if (quantity == null) {
            throw new BusinessException("INVALID_QUANTITY", "Количество не указано");
        }

        if (quantity.compareTo(BigDecimal.ZERO) < 0) {
            throw new BusinessException("INVALID_QUANTITY", "Количество не может быть отрицательным");
        }

        if (unit == UnitType.PCS) {
            validatePcsQuantity(quantity);
        } else if (unit == UnitType.KG) {
            validateKgQuantity(quantity);
        }
    }

    private void validatePcsQuantity(BigDecimal quantity) {
        if (quantity.stripTrailingZeros().scale() > 0) {
            throw new BusinessException("INVALID_QUANTITY",
                    "Для штучных товаров (PCS) количество должно быть целым числом");
        }
    }

    private void validateKgQuantity(BigDecimal quantity) {
        if (quantity.stripTrailingZeros().scale() > MAX_SCALE_KG) {
            throw new BusinessException("INVALID_QUANTITY",
                    String.format("Для весовых товаров (KG) максимум %d знака после запятой",
                            MAX_SCALE_KG));
        }
    }

    public BigDecimal normalizeQuantity(BigDecimal quantity, UnitType unit) {
        if (quantity == null) {
            return null;
        }

        if (unit == UnitType.PCS) {
            return quantity.setScale(0, java.math.RoundingMode.UNNECESSARY);
        } else {
            return quantity.setScale(MAX_SCALE_KG, java.math.RoundingMode.HALF_UP);
        }
    }
}
