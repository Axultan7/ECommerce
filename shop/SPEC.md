# Спецификация eCommerce B2C магазина

## 1. Технологии и ограничения

### 1.1 Технологический стек

| Компонент | Технология |
|-----------|------------|
| Язык | Java 21 |
| Фреймворк | Spring Boot 3.x |
| Web | Spring Web (REST API) |
| ORM | Spring Data JPA + Hibernate |
| Безопасность | Spring Security + JWT |
| Валидация | Jakarta Bean Validation |
| База данных | PostgreSQL 15+ |
| Миграции | Flyway |
| Мониторинг | Spring Actuator |
| Сборка | Gradle |

### 1.2 Архитектурные принципы

- **Модульный монолит**: один деплой, но строгое разделение по доменам (package-by-feature)
- **Слоёная архитектура внутри модуля**: Controller → Service → Repository → DB
- **Инкапсуляция модулей**: модули взаимодействуют только через публичные фасады
- **Аутентификация**: JWT (stateless)
- **Авторизация**: RBAC (Role-Based Access Control)

---

## 2. Структура модулей

```
com.company.shop/
├── ShopApplication.java           # Точка входа
├── common/                        # Общие компоненты
│   ├── config/
│   │   ├── SecurityConfig.java
│   │   └── JwtConfig.java
│   ├── exception/
│   │   ├── BusinessException.java
│   │   ├── EntityNotFoundException.java
│   │   ├── InsufficientStockException.java
│   │   └── GlobalExceptionHandler.java
│   └── validation/
│       ├── QuantityValidator.java
│       └── ValidQuantity.java
│
├── users/                         # Модуль пользователей
│   ├── api/
│   │   ├── AuthController.java
│   │   ├── UserController.java
│   │   └── dto/
│   ├── domain/
│   │   ├── User.java
│   │   └── Role.java
│   ├── repository/
│   │   └── UserRepository.java
│   ├── service/
│   │   ├── UserService.java       # Публичный фасад
│   │   └── AuthService.java
│   └── security/
│       ├── JwtTokenProvider.java
│       └── UserDetailsServiceImpl.java
│
├── catalog/                       # Модуль каталога
│   ├── api/
│   │   ├── CategoryController.java
│   │   ├── ProductController.java
│   │   └── dto/
│   ├── domain/
│   │   ├── Category.java
│   │   ├── Product.java
│   │   └── UnitType.java
│   ├── repository/
│   │   ├── CategoryRepository.java
│   │   └── ProductRepository.java
│   └── service/
│       ├── CategoryService.java
│       └── ProductService.java    # Публичный фасад
│
├── inventory/                     # Модуль склада
│   ├── api/
│   │   ├── InventoryController.java
│   │   └── dto/
│   ├── domain/
│   │   ├── InventoryLot.java
│   │   ├── StockMovement.java
│   │   └── MovementType.java
│   ├── repository/
│   │   ├── InventoryLotRepository.java
│   │   └── StockMovementRepository.java
│   └── service/
│       └── InventoryService.java  # Публичный фасад (FEFO списание)
│
├── orders/                        # Модуль заказов
│   ├── api/
│   │   ├── OrderController.java
│   │   └── dto/
│   ├── domain/
│   │   ├── Order.java
│   │   ├── OrderItem.java
│   │   └── OrderStatus.java
│   ├── repository/
│   │   ├── OrderRepository.java
│   │   └── OrderItemRepository.java
│   └── service/
│       └── OrderService.java      # Публичный фасад
│
├── notifications/                 # Модуль уведомлений
│   ├── api/
│   │   ├── NotificationController.java
│   │   └── dto/
│   ├── domain/
│   │   ├── Notification.java
│   │   ├── NotificationSettings.java
│   │   └── NotificationType.java
│   ├── repository/
│   │   ├── NotificationRepository.java
│   │   └── NotificationSettingsRepository.java
│   ├── scheduler/
│   │   └── ExpirationCheckScheduler.java
│   └── service/
│       └── NotificationService.java  # Публичный фасад
│
└── analytics/                     # Модуль аналитики
    ├── api/
    │   ├── DashboardController.java
    │   └── dto/
    └── service/
        └── AnalyticsService.java  # Публичный фасад
```

### 2.1 Публичные фасады модулей

Каждый модуль предоставляет публичный интерфейс (фасад) для взаимодействия с другими модулями:

| Модуль | Фасад | Методы |
|--------|-------|--------|
| users | `UserService` | `findById()`, `getCurrentUser()`, `findByRole()` |
| catalog | `ProductService` | `findById()`, `getUnitType()`, `decrementStock()` |
| inventory | `InventoryService` | `reserveStock()`, `releaseStock()`, `getTotalStock()` |
| orders | `OrderService` | `findByCustomer()`, `getOrdersByDateRange()` |
| notifications | `NotificationService` | `createNotification()`, `getUnread()` |
| analytics | `AnalyticsService` | `getTodayStats()`, `getTopProducts()`, `getReorderList()` |

---

## 3. Роли и доступы (RBAC)

### 3.1 Роли

| Роль | Описание |
|------|----------|
| `ADMIN` | Полный доступ ко всем ресурсам |
| `MANAGER` | Управление складом, просмотр аналитики |
| `STOREKEEPER` | Работа с партиями и остатками |
| `CUSTOMER` | Просмотр каталога, оформление заказов |

### 3.2 Матрица доступа к эндпоинтам

```
┌─────────────────────────────────┬───────┬─────────┬─────────────┬──────────┐
│ Эндпоинт                        │ ADMIN │ MANAGER │ STOREKEEPER │ CUSTOMER │
├─────────────────────────────────┼───────┼─────────┼─────────────┼──────────┤
│ POST /auth/login                │   ✓   │    ✓    │      ✓      │    ✓     │
│ POST /auth/register             │   ✓   │    ✓    │      ✓      │    ✓     │
├─────────────────────────────────┼───────┼─────────┼─────────────┼──────────┤
│ GET  /api/categories            │   ✓   │    ✓    │      ✓      │    ✓     │
│ POST /admin/categories          │   ✓   │    -    │      -      │    -     │
│ PUT  /admin/categories/{id}     │   ✓   │    -    │      -      │    -     │
├─────────────────────────────────┼───────┼─────────┼─────────────┼──────────┤
│ GET  /api/products              │   ✓   │    ✓    │      ✓      │    ✓     │
│ POST /admin/products            │   ✓   │    -    │      -      │    -     │
│ PUT  /admin/products/{id}       │   ✓   │    -    │      -      │    -     │
├─────────────────────────────────┼───────┼─────────┼─────────────┼──────────┤
│ GET  /admin/inventory/lots      │   ✓   │    ✓    │      ✓      │    -     │
│ POST /admin/inventory/lots      │   ✓   │    ✓    │      ✓      │    -     │
│ POST /admin/inventory/adjust    │   ✓   │    ✓    │      ✓      │    -     │
├─────────────────────────────────┼───────┼─────────┼─────────────┼──────────┤
│ POST /orders                    │   ✓   │    ✓    │      -      │    ✓     │
│ GET  /orders                    │   ✓   │    ✓    │      -      │    ✓*    │
│ POST /orders/{id}/pay           │   ✓   │    ✓    │      -      │    ✓*    │
│ GET  /admin/orders              │   ✓   │    ✓    │      -      │    -     │
├─────────────────────────────────┼───────┼─────────┼─────────────┼──────────┤
│ GET  /notifications             │   ✓   │    ✓    │      ✓      │    ✓     │
│ PUT  /notifications/{id}/read   │   ✓   │    ✓    │      ✓      │    ✓     │
│ PUT  /admin/notifications/settings │ ✓  │    ✓    │      -      │    -     │
├─────────────────────────────────┼───────┼─────────┼─────────────┼──────────┤
│ GET  /admin/dashboard/today     │   ✓   │    ✓    │      -      │    -     │
│ GET  /admin/dashboard/reorder   │   ✓   │    ✓    │      ✓      │    -     │
│ GET  /admin/dashboard/top-products │ ✓  │    ✓    │      -      │    -     │
└─────────────────────────────────┴───────┴─────────┴─────────────┴──────────┘

* CUSTOMER видит только свои заказы
```

### 3.3 Конфигурация Spring Security

```java
@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        return http
            .csrf(csrf -> csrf.disable())
            .sessionManagement(sm -> sm.sessionCreationPolicy(STATELESS))
            .authorizeHttpRequests(auth -> auth
                // Публичные эндпоинты
                .requestMatchers("/auth/**").permitAll()
                .requestMatchers("/api/categories/**", "/api/products/**").permitAll()

                // Админские эндпоинты
                .requestMatchers("/admin/categories/**", "/admin/products/**")
                    .hasRole("ADMIN")
                .requestMatchers("/admin/inventory/**")
                    .hasAnyRole("ADMIN", "MANAGER", "STOREKEEPER")
                .requestMatchers("/admin/orders/**")
                    .hasAnyRole("ADMIN", "MANAGER")
                .requestMatchers("/admin/dashboard/**")
                    .hasAnyRole("ADMIN", "MANAGER")
                .requestMatchers("/admin/notifications/settings")
                    .hasAnyRole("ADMIN", "MANAGER")

                // Пользовательские эндпоинты
                .requestMatchers("/orders/**", "/notifications/**")
                    .authenticated()

                .anyRequest().authenticated()
            )
            .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class)
            .build();
    }
}
```

---

## 4. Каталог: категории и товары

### 4.1 Единицы измерения

```java
public enum UnitType {
    KG,   // Килограммы (допускает дробные значения до 3 знаков)
    PCS   // Штуки (только целые значения)
}
```

### 4.2 Категория

| Поле | Тип | Описание |
|------|-----|----------|
| id | UUID | Первичный ключ |
| name | String | Название категории |
| defaultUnit | UnitType | Единица измерения по умолчанию |
| createdAt | LocalDateTime | Дата создания |

**Примеры категорий:**

| Название | defaultUnit |
|----------|-------------|
| Зерно | KG |
| Сахар | KG |
| Напитки | PCS |
| Прочее | PCS |

### 4.3 Товар

| Поле | Тип | Обязательное | Описание |
|------|-----|--------------|----------|
| id | UUID | Да | Первичный ключ |
| sku | String | Да | Уникальный артикул |
| name | String | Да | Название товара |
| categoryId | UUID | Да | FK на категорию |
| unit | UnitType | Нет* | Единица измерения |
| price | BigDecimal | Да | Цена продажи (>= 0) |
| costPrice | BigDecimal | Нет | Себестоимость |
| description | String | Нет | Описание |
| images | String[] | Нет | URL изображений |
| isActive | Boolean | Да | Активен ли товар |
| reorderPoint | BigDecimal | Да | Точка дозаказа (>= 0) |
| createdAt | LocalDateTime | Да | Дата создания |

*Если `unit` не указан, берётся `defaultUnit` из категории.

### 4.4 Валидации

```java
// SKU
@Pattern(regexp = "^[A-Z0-9-]{3,50}$", message = "SKU должен содержать только A-Z, 0-9, -")
private String sku;

// Price
@DecimalMin(value = "0.00", message = "Цена не может быть отрицательной")
@Digits(integer = 10, fraction = 2)
private BigDecimal price;

// ReorderPoint
@DecimalMin(value = "0.000", message = "Точка дозаказа не может быть отрицательной")
@Digits(integer = 10, fraction = 3)
private BigDecimal reorderPoint;
```

---

## 5. Склад: партии и движения

### 5.1 Партия (InventoryLot)

| Поле | Тип | Обязательное | Описание |
|------|-----|--------------|----------|
| id | UUID | Да | Первичный ключ |
| productId | UUID | Да | FK на товар |
| quantityAvailable | BigDecimal | Да | Доступное количество |
| expirationDate | LocalDate | Нет* | Срок годности |
| manufacturedAt | LocalDate | Нет | Дата производства |
| purchasePrice | BigDecimal | Нет | Закупочная цена |
| supplier | String | Нет | Поставщик |
| createdAt | LocalDateTime | Да | Дата создания |

*Если `expirationDate = null`, товар считается бессрочным и списывается в последнюю очередь.

### 5.2 Движение склада (StockMovement)

| Поле | Тип | Описание |
|------|-----|----------|
| id | UUID | Первичный ключ |
| productId | UUID | FK на товар |
| lotId | UUID | FK на партию (nullable) |
| type | MovementType | Тип движения |
| quantityDelta | BigDecimal | Изменение количества |
| reason | String | Причина (опционально) |
| referenceType | String | Тип связанной сущности |
| referenceId | UUID | ID связанной сущности |
| createdAt | LocalDateTime | Дата создания |

### 5.3 Типы движений

```java
public enum MovementType {
    IN,         // Приход товара
    OUT,        // Расход (продажа)
    ADJUSTMENT, // Корректировка (инвентаризация)
    RETURN      // Возврат от покупателя
}
```

### 5.4 Правило FEFO (First-Expire-First-Out)

При списании товара:
1. Получить все партии товара с `quantityAvailable > 0`
2. Отсортировать: `expirationDate ASC NULLS LAST`
3. Списывать последовательно пока `need > 0`
4. Партии без срока (null) списываются последними

```java
public void reserveStock(UUID productId, BigDecimal quantity) {
    List<InventoryLot> lots = lotRepository.findAvailableLotsFEFO(productId);

    BigDecimal remaining = quantity;
    for (InventoryLot lot : lots) {
        if (remaining.compareTo(BigDecimal.ZERO) <= 0) break;

        BigDecimal toDeduct = remaining.min(lot.getQuantityAvailable());
        lot.setQuantityAvailable(lot.getQuantityAvailable().subtract(toDeduct));
        remaining = remaining.subtract(toDeduct);

        createMovement(productId, lot.getId(), MovementType.OUT, toDeduct.negate());
    }

    if (remaining.compareTo(BigDecimal.ZERO) > 0) {
        throw new InsufficientStockException(productId, quantity);
    }
}
```

---

## 6. Заказы

### 6.1 Заказ (Order)

| Поле | Тип | Описание |
|------|-----|----------|
| id | UUID | Первичный ключ |
| customerId | UUID | FK на пользователя |
| status | OrderStatus | Статус заказа |
| totalAmount | BigDecimal | Общая сумма |
| createdAt | LocalDateTime | Дата создания |
| paidAt | LocalDateTime | Дата оплаты (nullable) |

### 6.2 Статусы заказа

```java
public enum OrderStatus {
    DRAFT,      // Черновик (корзина)
    PAID,       // Оплачен
    SHIPPED,    // Отправлен
    CANCELLED   // Отменён
}
```

### 6.3 Позиция заказа (OrderItem)

| Поле | Тип | Описание |
|------|-----|----------|
| id | UUID | Первичный ключ |
| orderId | UUID | FK на заказ |
| productId | UUID | FK на товар |
| quantity | BigDecimal | Количество |
| unitPrice | BigDecimal | Цена на момент покупки |

### 6.4 Процесс оплаты

```java
@Transactional
public Order payOrder(UUID orderId) {
    Order order = orderRepository.findById(orderId)
        .orElseThrow(() -> new EntityNotFoundException("Order", orderId));

    if (order.getStatus() != OrderStatus.DRAFT) {
        throw new BusinessException("Заказ уже обработан");
    }

    // Проверка и резервирование остатков
    for (OrderItem item : order.getItems()) {
        inventoryService.reserveStock(item.getProductId(), item.getQuantity());
    }

    order.setStatus(OrderStatus.PAID);
    order.setPaidAt(LocalDateTime.now());

    return orderRepository.save(order);
}
```

---

## 7. Правила количества для KG и PCS

### 7.1 Валидация

| Единица | Допустимые значения | Примеры |
|---------|---------------------|---------|
| PCS | Только целые числа > 0 | 1, 2, 100 |
| KG | Дробные до 3 знаков > 0 | 0.5, 1.250, 10.000 |

### 7.2 Кастомный валидатор

```java
@Target({ElementType.FIELD, ElementType.PARAMETER})
@Retention(RetentionPolicy.RUNTIME)
@Constraint(validatedBy = QuantityValidator.class)
public @interface ValidQuantity {
    String message() default "Некорректное количество";
    Class<?>[] groups() default {};
    Class<? extends Payload>[] payload() default {};
}

public class QuantityValidator implements ConstraintValidator<ValidQuantity, BigDecimal> {

    public boolean isValid(BigDecimal value, UnitType unit) {
        if (value == null || value.compareTo(BigDecimal.ZERO) <= 0) {
            return false;
        }

        if (unit == UnitType.PCS) {
            // Дробная часть запрещена
            return value.stripTrailingZeros().scale() <= 0;
        } else {
            // KG: максимум 3 знака после запятой
            return value.scale() <= 3;
        }
    }
}
```

### 7.3 Сервисная валидация

```java
public void validateQuantity(BigDecimal quantity, UnitType unit) {
    if (quantity.compareTo(BigDecimal.ZERO) <= 0) {
        throw new BusinessException("Количество должно быть больше 0");
    }

    if (unit == UnitType.PCS && quantity.stripTrailingZeros().scale() > 0) {
        throw new BusinessException("Для штучных товаров количество должно быть целым");
    }

    if (unit == UnitType.KG && quantity.scale() > 3) {
        throw new BusinessException("Для весовых товаров максимум 3 знака после запятой");
    }
}
```

---

## 8. Уведомления

### 8.1 Типы уведомлений

```java
public enum NotificationType {
    EXPIRING_SOON,  // Скоро истекает срок годности
    EXPIRED,        // Срок годности истёк
    LOW_STOCK       // Низкий остаток
}
```

### 8.2 Уведомление (Notification)

| Поле | Тип | Описание |
|------|-----|----------|
| id | UUID | Первичный ключ |
| type | NotificationType | Тип уведомления |
| title | String | Заголовок |
| message | String | Сообщение |
| recipientUserId | UUID | Получатель (nullable = для роли) |
| recipientRole | Role | Роль-получатель |
| createdAt | LocalDateTime | Дата создания |
| readAt | LocalDateTime | Дата прочтения (nullable) |

### 8.3 Настройки уведомлений

| Поле | Тип | Описание |
|------|-----|----------|
| id | UUID | Первичный ключ |
| daysBeforeExpiration | Integer | За сколько дней уведомлять |
| enabled | Boolean | Включены ли уведомления |
| channel | String | Канал (IN_APP, EMAIL) |

### 8.4 Фоновая задача (Cron)

```java
@Component
@RequiredArgsConstructor
public class ExpirationCheckScheduler {

    private final InventoryLotRepository lotRepository;
    private final NotificationService notificationService;
    private final NotificationSettingsRepository settingsRepository;

    @Scheduled(cron = "0 0 8 * * *") // Каждый день в 8:00
    @Transactional
    public void checkExpiringLots() {
        NotificationSettings settings = settingsRepository.getGlobalSettings();
        if (!settings.isEnabled()) return;

        LocalDate threshold = LocalDate.now().plusDays(settings.getDaysBeforeExpiration());

        List<InventoryLot> expiringLots = lotRepository
            .findByExpirationDateLessThanEqualAndQuantityAvailableGreaterThan(
                threshold, BigDecimal.ZERO);

        for (InventoryLot lot : expiringLots) {
            notificationService.createExpirationNotification(lot);
        }
    }

    @Scheduled(cron = "0 0 9 * * *") // Каждый день в 9:00
    @Transactional
    public void checkLowStock() {
        List<Product> lowStockProducts = productRepository.findLowStockProducts();

        for (Product product : lowStockProducts) {
            notificationService.createLowStockNotification(product);
        }
    }
}
```

### 8.5 Идемпотентность уведомлений

Чтобы не создавать дубликаты:

```java
public void createExpirationNotification(InventoryLot lot) {
    // Ключ идемпотентности: lotId + type + неделя
    String idempotencyKey = String.format("%s:%s:%s",
        lot.getId(),
        NotificationType.EXPIRING_SOON,
        LocalDate.now().get(WeekFields.ISO.weekOfYear()));

    if (notificationRepository.existsByIdempotencyKey(idempotencyKey)) {
        return; // Уже отправлено на этой неделе
    }

    Notification notification = Notification.builder()
        .type(NotificationType.EXPIRING_SOON)
        .title("Истекает срок годности")
        .message(String.format("Партия товара '%s' истекает %s",
            lot.getProduct().getName(),
            lot.getExpirationDate()))
        .recipientRole(Role.MANAGER)
        .idempotencyKey(idempotencyKey)
        .build();

    notificationRepository.save(notification);
}
```

---

## 9. Аналитика

### 9.1 Метрики дашборда

#### Статистика за сегодня
```json
GET /admin/dashboard/today

{
  "date": "2025-12-25",
  "paidOrdersCount": 12,
  "soldUnits": 47.750,
  "revenue": 345000.00
}
```

#### Товары к дозаказу
```json
GET /admin/dashboard/reorder

{
  "items": [
    {
      "productId": "uuid",
      "sku": "SUGAR-001",
      "name": "Сахар белый",
      "currentStock": 5.000,
      "reorderPoint": 20.000,
      "missingAmount": 15.000,
      "unit": "KG"
    }
  ]
}
```

#### Топ-5 товаров
```json
GET /admin/dashboard/top-products?period=30d

{
  "period": {
    "from": "2025-11-25",
    "to": "2025-12-25"
  },
  "products": [
    {
      "productId": "uuid",
      "sku": "SUGAR-001",
      "name": "Сахар белый",
      "soldQuantity": 150.500,
      "revenue": 225750.00,
      "unit": "KG"
    }
  ]
}
```

---

## 10. REST API

### 10.1 Аутентификация

#### Регистрация
```http
POST /auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePass123!",
  "name": "Иван Иванов"
}

Response 201:
{
  "id": "uuid",
  "email": "user@example.com",
  "name": "Иван Иванов",
  "role": "CUSTOMER"
}
```

#### Вход
```http
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePass123!"
}

Response 200:
{
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "tokenType": "Bearer",
  "expiresIn": 86400
}
```

### 10.2 Категории

#### Создание (Admin)
```http
POST /admin/categories
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "Сахар",
  "defaultUnit": "KG"
}

Response 201:
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "name": "Сахар",
  "defaultUnit": "KG",
  "createdAt": "2025-12-25T10:00:00"
}
```

#### Список (Публичный)
```http
GET /api/categories

Response 200:
{
  "content": [
    {
      "id": "uuid",
      "name": "Сахар",
      "defaultUnit": "KG"
    }
  ],
  "totalElements": 10,
  "totalPages": 1
}
```

### 10.3 Товары

#### Создание (Admin)
```http
POST /admin/products
Authorization: Bearer {token}
Content-Type: application/json

{
  "sku": "SUGAR-001",
  "name": "Сахар белый",
  "categoryId": "550e8400-e29b-41d4-a716-446655440000",
  "price": 1500.00,
  "reorderPoint": 20.000,
  "isActive": true
}

Response 201:
{
  "id": "660e8400-e29b-41d4-a716-446655440001",
  "sku": "SUGAR-001",
  "name": "Сахар белый",
  "categoryId": "550e8400-e29b-41d4-a716-446655440000",
  "unit": "KG",
  "price": 1500.00,
  "reorderPoint": 20.000,
  "isActive": true,
  "createdAt": "2025-12-25T10:05:00"
}
```

#### Список с фильтрами (Публичный)
```http
GET /api/products?categoryId=uuid&isActive=true&search=сахар&page=0&size=20

Response 200:
{
  "content": [
    {
      "id": "uuid",
      "sku": "SUGAR-001",
      "name": "Сахар белый",
      "categoryId": "uuid",
      "categoryName": "Сахар",
      "unit": "KG",
      "price": 1500.00,
      "isActive": true
    }
  ],
  "totalElements": 5,
  "totalPages": 1
}
```

### 10.4 Склад

#### Приход партии
```http
POST /admin/inventory/lots
Authorization: Bearer {token}
Content-Type: application/json

{
  "productId": "660e8400-e29b-41d4-a716-446655440001",
  "quantity": 50.000,
  "expirationDate": "2026-02-10",
  "purchasePrice": 1200.00,
  "supplier": "ООО Поставщик"
}

Response 201:
{
  "id": "770e8400-e29b-41d4-a716-446655440002",
  "productId": "660e8400-e29b-41d4-a716-446655440001",
  "quantityAvailable": 50.000,
  "expirationDate": "2026-02-10",
  "purchasePrice": 1200.00,
  "supplier": "ООО Поставщик",
  "createdAt": "2025-12-25T10:10:00"
}
```

#### Корректировка остатков
```http
POST /admin/inventory/adjust
Authorization: Bearer {token}
Content-Type: application/json

{
  "lotId": "770e8400-e29b-41d4-a716-446655440002",
  "newQuantity": 48.500,
  "reason": "Инвентаризация: недостача"
}

Response 200:
{
  "lotId": "uuid",
  "previousQuantity": 50.000,
  "newQuantity": 48.500,
  "adjustment": -1.500
}
```

#### Остатки товара
```http
GET /admin/inventory/products/{productId}/stock

Response 200:
{
  "productId": "uuid",
  "productName": "Сахар белый",
  "totalStock": 148.500,
  "lots": [
    {
      "lotId": "uuid",
      "quantity": 48.500,
      "expirationDate": "2026-02-10"
    },
    {
      "lotId": "uuid2",
      "quantity": 100.000,
      "expirationDate": null
    }
  ]
}
```

### 10.5 Заказы

#### Создание заказа (Customer)
```http
POST /orders
Authorization: Bearer {token}
Content-Type: application/json

{
  "items": [
    { "productId": "uuid1", "quantity": 2 },
    { "productId": "uuid2", "quantity": 0.750 }
  ]
}

Response 201:
{
  "id": "880e8400-e29b-41d4-a716-446655440003",
  "customerId": "uuid",
  "status": "DRAFT",
  "items": [
    {
      "productId": "uuid1",
      "productName": "Напиток газированный",
      "quantity": 2,
      "unitPrice": 150.00,
      "subtotal": 300.00
    },
    {
      "productId": "uuid2",
      "productName": "Сахар белый",
      "quantity": 0.750,
      "unitPrice": 1500.00,
      "subtotal": 1125.00
    }
  ],
  "totalAmount": 1425.00,
  "createdAt": "2025-12-25T10:15:00"
}
```

#### Оплата заказа
```http
POST /orders/{orderId}/pay
Authorization: Bearer {token}

Response 200:
{
  "id": "uuid",
  "status": "PAID",
  "paidAt": "2025-12-25T10:16:00",
  "totalAmount": 1425.00
}
```

#### История заказов (Customer)
```http
GET /orders?page=0&size=10

Response 200:
{
  "content": [
    {
      "id": "uuid",
      "status": "PAID",
      "totalAmount": 1425.00,
      "itemsCount": 2,
      "createdAt": "2025-12-25T10:15:00",
      "paidAt": "2025-12-25T10:16:00"
    }
  ],
  "totalElements": 15
}
```

### 10.6 Уведомления

#### Список уведомлений
```http
GET /notifications?unreadOnly=true

Response 200:
{
  "content": [
    {
      "id": "uuid",
      "type": "EXPIRING_SOON",
      "title": "Истекает срок годности",
      "message": "Партия товара 'Сахар белый' истекает 2026-01-10",
      "createdAt": "2025-12-25T08:00:00",
      "readAt": null
    }
  ],
  "unreadCount": 3
}
```

#### Отметить прочитанным
```http
PUT /notifications/{id}/read
Authorization: Bearer {token}

Response 200:
{
  "id": "uuid",
  "readAt": "2025-12-25T10:20:00"
}
```

### 10.7 Аналитика

#### Статистика сегодня
```http
GET /admin/dashboard/today
Authorization: Bearer {token}

Response 200:
{
  "date": "2025-12-25",
  "paidOrdersCount": 12,
  "soldUnits": 47.750,
  "revenue": 345000.00
}
```

#### Товары к дозаказу
```http
GET /admin/dashboard/reorder
Authorization: Bearer {token}

Response 200:
{
  "items": [
    {
      "productId": "uuid",
      "sku": "SUGAR-001",
      "name": "Сахар белый",
      "currentStock": 5.000,
      "reorderPoint": 20.000,
      "missingAmount": 15.000,
      "unit": "KG"
    }
  ]
}
```

#### Топ-5 товаров
```http
GET /admin/dashboard/top-products?from=2025-11-25&to=2025-12-25
Authorization: Bearer {token}

Response 200:
{
  "period": {
    "from": "2025-11-25",
    "to": "2025-12-25"
  },
  "products": [
    {
      "rank": 1,
      "productId": "uuid",
      "sku": "SUGAR-001",
      "name": "Сахар белый",
      "soldQuantity": 150.500,
      "revenue": 225750.00,
      "unit": "KG"
    },
    {
      "rank": 2,
      "productId": "uuid2",
      "sku": "DRINK-001",
      "name": "Напиток газированный",
      "soldQuantity": 120,
      "revenue": 18000.00,
      "unit": "PCS"
    }
  ]
}
```

---

## 11. Коды ошибок

| HTTP код | Код ошибки | Описание |
|----------|------------|----------|
| 400 | VALIDATION_ERROR | Ошибка валидации |
| 400 | INVALID_QUANTITY | Некорректное количество |
| 401 | UNAUTHORIZED | Не авторизован |
| 403 | ACCESS_DENIED | Доступ запрещён |
| 404 | ENTITY_NOT_FOUND | Сущность не найдена |
| 409 | DUPLICATE_SKU | SKU уже существует |
| 409 | INSUFFICIENT_STOCK | Недостаточно остатков |
| 409 | ORDER_ALREADY_PAID | Заказ уже оплачен |
| 500 | INTERNAL_ERROR | Внутренняя ошибка |

```json
{
  "timestamp": "2025-12-25T10:30:00",
  "status": 409,
  "error": "Conflict",
  "code": "INSUFFICIENT_STOCK",
  "message": "Недостаточно остатков для товара 'Сахар белый'. Запрошено: 100.000, доступно: 48.500",
  "path": "/orders/uuid/pay"
}
```
