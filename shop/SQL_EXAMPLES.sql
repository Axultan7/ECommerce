-- ============================================
-- SQL Примеры запросов для eCommerce Shop
-- PostgreSQL
-- ============================================

-- ============================================
-- 1. ВЫРУЧКА СЕГОДНЯ
-- ============================================
-- Сумма totalAmount по оплаченным заказам за сегодня
SELECT
    COALESCE(SUM(total_amount), 0) as revenue
FROM orders
WHERE status = 'PAID'
  AND paid_at >= CURRENT_DATE
  AND paid_at < CURRENT_DATE + INTERVAL '1 day';

-- Детальная статистика за сегодня
SELECT
    CURRENT_DATE as date,
    COUNT(*) as paid_orders_count,
    COALESCE(SUM(total_amount), 0) as revenue
FROM orders
WHERE status = 'PAID'
  AND paid_at >= CURRENT_DATE
  AND paid_at < CURRENT_DATE + INTERVAL '1 day';

-- ============================================
-- 2. ПРОДАНО СЕГОДНЯ (сумма quantity)
-- ============================================
SELECT
    COALESCE(SUM(oi.quantity), 0) as sold_units
FROM order_items oi
JOIN orders o ON o.id = oi.order_id
WHERE o.status = 'PAID'
  AND o.paid_at >= CURRENT_DATE
  AND o.paid_at < CURRENT_DATE + INTERVAL '1 day';

-- Полная статистика дня
SELECT
    CURRENT_DATE as date,
    COUNT(DISTINCT o.id) as paid_orders_count,
    COALESCE(SUM(oi.quantity), 0) as sold_units,
    COALESCE(SUM(o.total_amount), 0) as revenue
FROM orders o
LEFT JOIN order_items oi ON o.id = oi.order_id
WHERE o.status = 'PAID'
  AND o.paid_at >= CURRENT_DATE
  AND o.paid_at < CURRENT_DATE + INTERVAL '1 day';

-- ============================================
-- 3. ТОВАРЫ К ЗАКАЗУ (reorder list)
-- ============================================
-- Товары, у которых остаток <= reorder_point
SELECT
    p.id as product_id,
    p.sku,
    p.name,
    p.unit,
    COALESCE(s.total_stock, 0) as current_stock,
    p.reorder_point,
    GREATEST(p.reorder_point - COALESCE(s.total_stock, 0), 0) as missing_amount
FROM products p
LEFT JOIN (
    SELECT
        product_id,
        SUM(quantity_available) as total_stock
    FROM inventory_lots
    WHERE quantity_available > 0
    GROUP BY product_id
) s ON p.id = s.product_id
WHERE p.is_active = TRUE
  AND COALESCE(s.total_stock, 0) <= p.reorder_point
ORDER BY missing_amount DESC;

-- ============================================
-- 4. ТОП-5 ТОВАРОВ ЗА ПОСЛЕДНИЕ 30 ДНЕЙ
-- ============================================
SELECT
    p.id as product_id,
    p.sku,
    p.name,
    p.unit,
    SUM(oi.quantity) as sold_quantity,
    SUM(oi.quantity * oi.unit_price) as revenue
FROM order_items oi
JOIN orders o ON o.id = oi.order_id
JOIN products p ON p.id = oi.product_id
WHERE o.status = 'PAID'
  AND o.paid_at >= NOW() - INTERVAL '30 days'
GROUP BY p.id, p.sku, p.name, p.unit
ORDER BY sold_quantity DESC
LIMIT 5;

-- Топ-5 с рангом
WITH ranked_products AS (
    SELECT
        p.id as product_id,
        p.sku,
        p.name,
        p.unit,
        SUM(oi.quantity) as sold_quantity,
        SUM(oi.quantity * oi.unit_price) as revenue,
        ROW_NUMBER() OVER (ORDER BY SUM(oi.quantity) DESC) as rank
    FROM order_items oi
    JOIN orders o ON o.id = oi.order_id
    JOIN products p ON p.id = oi.product_id
    WHERE o.status = 'PAID'
      AND o.paid_at >= NOW() - INTERVAL '30 days'
    GROUP BY p.id, p.sku, p.name, p.unit
)
SELECT * FROM ranked_products
WHERE rank <= 5;

-- ============================================
-- 5. FEFO СОРТИРОВКА ПАРТИЙ
-- ============================================
-- Получение партий для списания по FEFO
-- (expiration_date ASC NULLS LAST)
SELECT
    il.id as lot_id,
    il.product_id,
    il.quantity_available,
    il.expiration_date,
    p.name as product_name,
    p.sku
FROM inventory_lots il
JOIN products p ON p.id = il.product_id
WHERE il.product_id = :product_id  -- параметр
  AND il.quantity_available > 0
ORDER BY
    il.expiration_date ASC NULLS LAST,
    il.created_at ASC;

-- ============================================
-- 6. ПАРТИИ С ИСТЕКАЮЩИМ СРОКОМ
-- ============================================
-- За N дней до истечения (например 14 дней)
SELECT
    il.id as lot_id,
    il.product_id,
    p.sku,
    p.name as product_name,
    il.quantity_available,
    il.expiration_date,
    il.expiration_date - CURRENT_DATE as days_until_expiration
FROM inventory_lots il
JOIN products p ON p.id = il.product_id
WHERE il.expiration_date IS NOT NULL
  AND il.expiration_date <= CURRENT_DATE + INTERVAL '14 days'
  AND il.quantity_available > 0
ORDER BY il.expiration_date ASC;

-- ============================================
-- 7. ПРОСРОЧЕННЫЕ ПАРТИИ
-- ============================================
SELECT
    il.id as lot_id,
    il.product_id,
    p.sku,
    p.name as product_name,
    il.quantity_available,
    il.expiration_date,
    CURRENT_DATE - il.expiration_date as days_expired
FROM inventory_lots il
JOIN products p ON p.id = il.product_id
WHERE il.expiration_date IS NOT NULL
  AND il.expiration_date < CURRENT_DATE
  AND il.quantity_available > 0
ORDER BY il.expiration_date ASC;

-- ============================================
-- 8. ОБЩИЙ ОСТАТОК ТОВАРА
-- ============================================
SELECT
    p.id as product_id,
    p.sku,
    p.name,
    p.unit,
    COALESCE(SUM(il.quantity_available), 0) as total_stock
FROM products p
LEFT JOIN inventory_lots il ON il.product_id = p.id
WHERE p.is_active = TRUE
GROUP BY p.id, p.sku, p.name, p.unit
ORDER BY p.name;

-- ============================================
-- 9. ИСТОРИЯ ДВИЖЕНИЙ ТОВАРА
-- ============================================
SELECT
    sm.id,
    sm.type,
    sm.quantity_delta,
    sm.reason,
    sm.reference_type,
    sm.reference_id,
    sm.created_at,
    il.expiration_date as lot_expiration
FROM stock_movements sm
LEFT JOIN inventory_lots il ON il.id = sm.lot_id
WHERE sm.product_id = :product_id
ORDER BY sm.created_at DESC
LIMIT 100;

-- ============================================
-- 10. ВЫРУЧКА ПО КАТЕГОРИЯМ ЗА ПЕРИОД
-- ============================================
SELECT
    c.id as category_id,
    c.name as category_name,
    COUNT(DISTINCT o.id) as orders_count,
    SUM(oi.quantity) as sold_quantity,
    SUM(oi.quantity * oi.unit_price) as revenue
FROM categories c
JOIN products p ON p.category_id = c.id
JOIN order_items oi ON oi.product_id = p.id
JOIN orders o ON o.id = oi.order_id
WHERE o.status = 'PAID'
  AND o.paid_at >= :from_date
  AND o.paid_at <= :to_date
GROUP BY c.id, c.name
ORDER BY revenue DESC;

-- ============================================
-- 11. СТАТИСТИКА ЗАКАЗОВ ПО СТАТУСАМ
-- ============================================
SELECT
    status,
    COUNT(*) as count,
    COALESCE(SUM(total_amount), 0) as total_amount
FROM orders
WHERE created_at >= CURRENT_DATE - INTERVAL '30 days'
GROUP BY status
ORDER BY
    CASE status
        WHEN 'DRAFT' THEN 1
        WHEN 'PAID' THEN 2
        WHEN 'SHIPPED' THEN 3
        WHEN 'CANCELLED' THEN 4
    END;

-- ============================================
-- 12. СРЕДНИЙ ЧЕК ЗА ПЕРИОД
-- ============================================
SELECT
    DATE_TRUNC('day', paid_at) as date,
    COUNT(*) as orders_count,
    AVG(total_amount) as avg_check,
    SUM(total_amount) as revenue
FROM orders
WHERE status = 'PAID'
  AND paid_at >= CURRENT_DATE - INTERVAL '30 days'
GROUP BY DATE_TRUNC('day', paid_at)
ORDER BY date;

-- ============================================
-- 13. ПРИБЫЛЬ ПО ТОВАРАМ (если есть cost_price)
-- ============================================
SELECT
    p.id as product_id,
    p.sku,
    p.name,
    SUM(oi.quantity) as sold_quantity,
    SUM(oi.quantity * oi.unit_price) as revenue,
    SUM(oi.quantity * COALESCE(p.cost_price, 0)) as cost,
    SUM(oi.quantity * (oi.unit_price - COALESCE(p.cost_price, 0))) as profit,
    CASE
        WHEN SUM(oi.quantity * oi.unit_price) > 0
        THEN ROUND(
            SUM(oi.quantity * (oi.unit_price - COALESCE(p.cost_price, 0))) /
            SUM(oi.quantity * oi.unit_price) * 100, 2
        )
        ELSE 0
    END as margin_percent
FROM order_items oi
JOIN orders o ON o.id = oi.order_id
JOIN products p ON p.id = oi.product_id
WHERE o.status = 'PAID'
  AND o.paid_at >= CURRENT_DATE - INTERVAL '30 days'
GROUP BY p.id, p.sku, p.name
ORDER BY profit DESC;

-- ============================================
-- 14. ПОКУПАТЕЛИ С НАИБОЛЬШИМИ ПОКУПКАМИ
-- ============================================
SELECT
    u.id as customer_id,
    u.email,
    u.name,
    COUNT(o.id) as orders_count,
    SUM(o.total_amount) as total_spent,
    AVG(o.total_amount) as avg_check,
    MAX(o.paid_at) as last_order_date
FROM users u
JOIN orders o ON o.customer_id = u.id
WHERE u.role = 'CUSTOMER'
  AND o.status = 'PAID'
GROUP BY u.id, u.email, u.name
ORDER BY total_spent DESC
LIMIT 10;

-- ============================================
-- 15. ABC-АНАЛИЗ ТОВАРОВ
-- ============================================
WITH product_sales AS (
    SELECT
        p.id as product_id,
        p.sku,
        p.name,
        SUM(oi.quantity * oi.unit_price) as revenue
    FROM order_items oi
    JOIN orders o ON o.id = oi.order_id
    JOIN products p ON p.id = oi.product_id
    WHERE o.status = 'PAID'
      AND o.paid_at >= CURRENT_DATE - INTERVAL '90 days'
    GROUP BY p.id, p.sku, p.name
),
ranked AS (
    SELECT
        *,
        SUM(revenue) OVER () as total_revenue,
        SUM(revenue) OVER (ORDER BY revenue DESC) as cumulative_revenue
    FROM product_sales
)
SELECT
    product_id,
    sku,
    name,
    revenue,
    ROUND(revenue / total_revenue * 100, 2) as revenue_percent,
    ROUND(cumulative_revenue / total_revenue * 100, 2) as cumulative_percent,
    CASE
        WHEN cumulative_revenue / total_revenue <= 0.80 THEN 'A'
        WHEN cumulative_revenue / total_revenue <= 0.95 THEN 'B'
        ELSE 'C'
    END as abc_class
FROM ranked
ORDER BY revenue DESC;
