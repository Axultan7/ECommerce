package com.company.shop.common.exception;

import java.util.UUID;

public class EntityNotFoundException extends BusinessException {

    public EntityNotFoundException(String entityName, UUID id) {
        super("ENTITY_NOT_FOUND",
              String.format("%s с id '%s' не найден", entityName, id));
    }

    public EntityNotFoundException(String entityName, String field, String value) {
        super("ENTITY_NOT_FOUND",
              String.format("%s с %s '%s' не найден", entityName, field, value));
    }
}
