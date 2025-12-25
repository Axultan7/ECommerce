package com.company.shop.common.validation;

import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

import java.math.BigDecimal;

public class QuantityValidator implements ConstraintValidator<ValidQuantity, BigDecimal> {

    private boolean allowZero;
    private int maxScale;

    @Override
    public void initialize(ValidQuantity constraintAnnotation) {
        this.allowZero = constraintAnnotation.allowZero();
        this.maxScale = constraintAnnotation.maxScale();
    }

    @Override
    public boolean isValid(BigDecimal value, ConstraintValidatorContext context) {
        if (value == null) {
            return true; // @NotNull should handle null check
        }

        // Check positive
        if (allowZero) {
            if (value.compareTo(BigDecimal.ZERO) < 0) {
                setMessage(context, "Количество не может быть отрицательным");
                return false;
            }
        } else {
            if (value.compareTo(BigDecimal.ZERO) <= 0) {
                setMessage(context, "Количество должно быть больше 0");
                return false;
            }
        }

        // Check scale
        if (value.stripTrailingZeros().scale() > maxScale) {
            setMessage(context, String.format(
                    "Максимум %d знаков после запятой", maxScale));
            return false;
        }

        return true;
    }

    private void setMessage(ConstraintValidatorContext context, String message) {
        context.disableDefaultConstraintViolation();
        context.buildConstraintViolationWithTemplate(message)
                .addConstraintViolation();
    }
}
