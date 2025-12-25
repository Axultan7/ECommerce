package com.company.shop.common.exception;

public class DuplicateEntityException extends BusinessException {

    public DuplicateEntityException(String entityName, String field, String value) {
        super("DUPLICATE_" + field.toUpperCase(),
              String.format("%s с %s '%s' уже существует", entityName, field, value));
    }
}
