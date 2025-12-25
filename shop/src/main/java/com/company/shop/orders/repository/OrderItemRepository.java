package com.company.shop.orders.repository;

import com.company.shop.orders.domain.OrderItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Repository
public interface OrderItemRepository extends JpaRepository<OrderItem, UUID> {

    List<OrderItem> findByOrderId(UUID orderId);

    @Query("SELECT COALESCE(SUM(oi.quantity), 0) FROM OrderItem oi " +
           "JOIN oi.order o " +
           "WHERE o.status = 'PAID' AND o.paidAt BETWEEN :from AND :to")
    BigDecimal sumSoldQuantityByDateRange(
            @Param("from") LocalDateTime from,
            @Param("to") LocalDateTime to);

    @Query(value = """
        SELECT p.id as product_id, p.sku, p.name, p.unit,
               SUM(oi.quantity) as sold_quantity,
               SUM(oi.quantity * oi.unit_price) as revenue
        FROM order_items oi
        JOIN orders o ON o.id = oi.order_id
        JOIN products p ON p.id = oi.product_id
        WHERE o.status = 'PAID'
        AND o.paid_at BETWEEN :from AND :to
        GROUP BY p.id, p.sku, p.name, p.unit
        ORDER BY sold_quantity DESC
        LIMIT :limit
        """, nativeQuery = true)
    List<Object[]> findTopProductsByDateRange(
            @Param("from") LocalDateTime from,
            @Param("to") LocalDateTime to,
            @Param("limit") int limit);
}
