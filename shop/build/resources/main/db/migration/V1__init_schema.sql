-- ============================================
-- eCommerce Shop Database Schema
-- PostgreSQL 15+
-- ============================================

-- Расширения
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- 1. USERS (Пользователи)
-- ============================================
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    role VARCHAR(20) NOT NULL CHECK (role IN ('ADMIN', 'MANAGER', 'STOREKEEPER', 'CUSTOMER')),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);

COMMENT ON TABLE users IS 'Пользователи системы';
COMMENT ON COLUMN users.role IS 'Роль: ADMIN, MANAGER, STOREKEEPER, CUSTOMER';

-- ============================================
-- 2. CATEGORIES (Категории)
-- ============================================
CREATE TABLE categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    default_unit VARCHAR(10) NOT NULL CHECK (default_unit IN ('KG', 'PCS')),
    description VARCHAR(1000),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_categories_name ON categories(name);

COMMENT ON TABLE categories IS 'Категории товаров';
COMMENT ON COLUMN categories.default_unit IS 'Единица измерения по умолчанию: KG (кг) или PCS (шт)';

-- ============================================
-- 3. PRODUCTS (Товары)
-- ============================================
CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sku VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(255) NOT NULL,
    category_id UUID NOT NULL REFERENCES categories(id),
    unit VARCHAR(10) NOT NULL CHECK (unit IN ('KG', 'PCS')),
    price DECIMAL(12, 2) NOT NULL CHECK (price >= 0),
    cost_price DECIMAL(12, 2) CHECK (cost_price >= 0),
    description VARCHAR(2000),
    images JSONB,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    reorder_point DECIMAL(12, 3) NOT NULL DEFAULT 0 CHECK (reorder_point >= 0),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE UNIQUE INDEX idx_products_sku ON products(sku);
CREATE INDEX idx_products_category_id ON products(category_id);
CREATE INDEX idx_products_is_active ON products(is_active);
CREATE INDEX idx_products_name ON products(name);

COMMENT ON TABLE products IS 'Товары каталога';
COMMENT ON COLUMN products.sku IS 'Уникальный артикул товара (без штрих-кода)';
COMMENT ON COLUMN products.unit IS 'Единица измерения: KG или PCS';
COMMENT ON COLUMN products.reorder_point IS 'Минимальный остаток для дозаказа';

-- ============================================
-- 4. INVENTORY_LOTS (Партии товаров)
-- ============================================
CREATE TABLE inventory_lots (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL REFERENCES products(id),
    quantity_available DECIMAL(12, 3) NOT NULL CHECK (quantity_available >= 0),
    expiration_date DATE,
    manufactured_at DATE,
    purchase_price DECIMAL(12, 2) CHECK (purchase_price >= 0),
    supplier VARCHAR(255),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_inventory_lots_product_id ON inventory_lots(product_id);
CREATE INDEX idx_inventory_lots_expiration ON inventory_lots(product_id, expiration_date);
CREATE INDEX idx_inventory_lots_quantity ON inventory_lots(quantity_available) WHERE quantity_available > 0;

COMMENT ON TABLE inventory_lots IS 'Партии товаров на складе';
COMMENT ON COLUMN inventory_lots.expiration_date IS 'Срок годности (NULL = бессрочный)';
COMMENT ON COLUMN inventory_lots.quantity_available IS 'Доступное количество в партии';

-- ============================================
-- 5. STOCK_MOVEMENTS (Движения склада)
-- ============================================
CREATE TABLE stock_movements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL REFERENCES products(id),
    lot_id UUID REFERENCES inventory_lots(id),
    type VARCHAR(20) NOT NULL CHECK (type IN ('IN', 'OUT', 'ADJUSTMENT', 'RETURN')),
    quantity_delta DECIMAL(12, 3) NOT NULL,
    reason VARCHAR(500),
    reference_type VARCHAR(50),
    reference_id UUID,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_stock_movements_product_id ON stock_movements(product_id);
CREATE INDEX idx_stock_movements_lot_id ON stock_movements(lot_id);
CREATE INDEX idx_stock_movements_created_at ON stock_movements(product_id, created_at);
CREATE INDEX idx_stock_movements_reference ON stock_movements(reference_type, reference_id);

COMMENT ON TABLE stock_movements IS 'История движений товаров на складе';
COMMENT ON COLUMN stock_movements.type IS 'Тип: IN (приход), OUT (расход), ADJUSTMENT (корректировка), RETURN (возврат)';
COMMENT ON COLUMN stock_movements.quantity_delta IS 'Изменение количества (+ или -)';

-- ============================================
-- 6. ORDERS (Заказы)
-- ============================================
CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    customer_id UUID NOT NULL REFERENCES users(id),
    status VARCHAR(20) NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT', 'PAID', 'SHIPPED', 'CANCELLED')),
    total_amount DECIMAL(12, 2) NOT NULL DEFAULT 0 CHECK (total_amount >= 0),
    paid_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_orders_customer_id ON orders(customer_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_created_at ON orders(created_at, status);
CREATE INDEX idx_orders_paid_at ON orders(paid_at) WHERE paid_at IS NOT NULL;

COMMENT ON TABLE orders IS 'Заказы покупателей';
COMMENT ON COLUMN orders.status IS 'Статус: DRAFT, PAID, SHIPPED, CANCELLED';

-- ============================================
-- 7. ORDER_ITEMS (Позиции заказа)
-- ============================================
CREATE TABLE order_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id),
    quantity DECIMAL(12, 3) NOT NULL CHECK (quantity > 0),
    unit_price DECIMAL(12, 2) NOT NULL CHECK (unit_price >= 0),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_order_items_order_id ON order_items(order_id);
CREATE INDEX idx_order_items_product_id ON order_items(product_id);

COMMENT ON TABLE order_items IS 'Позиции заказа';
COMMENT ON COLUMN order_items.unit_price IS 'Цена на момент покупки';

-- ============================================
-- 8. NOTIFICATIONS (Уведомления)
-- ============================================
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    type VARCHAR(30) NOT NULL CHECK (type IN ('EXPIRING_SOON', 'EXPIRED', 'LOW_STOCK')),
    title VARCHAR(255) NOT NULL,
    message VARCHAR(2000) NOT NULL,
    recipient_user_id UUID REFERENCES users(id),
    recipient_role VARCHAR(20) CHECK (recipient_role IN ('ADMIN', 'MANAGER', 'STOREKEEPER', 'CUSTOMER')),
    read_at TIMESTAMP,
    idempotency_key VARCHAR(255) UNIQUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_notifications_recipient ON notifications(recipient_user_id, recipient_role);
CREATE INDEX idx_notifications_unread ON notifications(recipient_user_id, recipient_role, created_at) WHERE read_at IS NULL;
CREATE INDEX idx_notifications_type ON notifications(type);

COMMENT ON TABLE notifications IS 'Уведомления пользователям';
COMMENT ON COLUMN notifications.idempotency_key IS 'Ключ идемпотентности для предотвращения дублей';

-- ============================================
-- 9. NOTIFICATION_SETTINGS (Настройки уведомлений)
-- ============================================
CREATE TABLE notification_settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    days_before_expiration INTEGER NOT NULL DEFAULT 14 CHECK (days_before_expiration > 0),
    enabled BOOLEAN NOT NULL DEFAULT TRUE,
    channel VARCHAR(50) NOT NULL DEFAULT 'IN_APP',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE notification_settings IS 'Глобальные настройки уведомлений';

-- ============================================
-- Начальные данные
-- ============================================

-- Создание администратора (пароль: admin123)
INSERT INTO users (id, email, password_hash, name, role, is_active)
VALUES (
    uuid_generate_v4(),
    'admin@shop.com',
    '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZRGdjGj/n3.QGv.4F1l9O3Q.2F3Oe', -- bcrypt hash
    'Администратор',
    'ADMIN',
    TRUE
);

-- Настройки уведомлений по умолчанию
INSERT INTO notification_settings (id, days_before_expiration, enabled, channel)
VALUES (uuid_generate_v4(), 14, TRUE, 'IN_APP');

-- Категории по умолчанию
INSERT INTO categories (id, name, default_unit, description) VALUES
    (uuid_generate_v4(), 'Зерно', 'KG', 'Зерновые культуры'),
    (uuid_generate_v4(), 'Сахар', 'KG', 'Сахар и сахаросодержащие продукты'),
    (uuid_generate_v4(), 'Напитки', 'PCS', 'Напитки в бутылках и банках'),
    (uuid_generate_v4(), 'Прочее', 'PCS', 'Прочие товары');
