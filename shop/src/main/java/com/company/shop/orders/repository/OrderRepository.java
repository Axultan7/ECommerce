package com.company.shop.orders.repository;

import com.company.shop.orders.domain.Order;
import com.company.shop.orders.domain.OrderStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface OrderRepository extends JpaRepository<Order, UUID> {

    Page<Order> findByCustomerId(UUID customerId, Pageable pageable);

    Page<Order> findByStatus(OrderStatus status, Pageable pageable);

    @Query("SELECT o FROM Order o LEFT JOIN FETCH o.items WHERE o.id = :id")
    Optional<Order> findByIdWithItems(@Param("id") UUID id);

    @Query("SELECT o FROM Order o WHERE o.customer.id = :customerId " +
           "AND o.status = :status")
    List<Order> findByCustomerIdAndStatus(
            @Param("customerId") UUID customerId,
            @Param("status") OrderStatus status);

    @Query("SELECT o FROM Order o WHERE o.status = :status " +
           "AND o.paidAt BETWEEN :from AND :to")
    List<Order> findPaidOrdersByDateRange(
            @Param("status") OrderStatus status,
            @Param("from") LocalDateTime from,
            @Param("to") LocalDateTime to);

    @Query("SELECT COUNT(o) FROM Order o WHERE o.status = :status " +
           "AND o.paidAt BETWEEN :from AND :to")
    long countPaidOrdersByDateRange(
            @Param("status") OrderStatus status,
            @Param("from") LocalDateTime from,
            @Param("to") LocalDateTime to);

    @Query("SELECT COALESCE(SUM(o.totalAmount), 0) FROM Order o " +
           "WHERE o.status = :status AND o.paidAt BETWEEN :from AND :to")
    java.math.BigDecimal sumRevenueByDateRange(
            @Param("status") OrderStatus status,
            @Param("from") LocalDateTime from,
            @Param("to") LocalDateTime to);
}
