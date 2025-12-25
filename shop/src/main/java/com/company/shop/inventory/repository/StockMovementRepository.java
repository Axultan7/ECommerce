package com.company.shop.inventory.repository;

import com.company.shop.inventory.domain.MovementType;
import com.company.shop.inventory.domain.StockMovement;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Repository
public interface StockMovementRepository extends JpaRepository<StockMovement, UUID> {

    Page<StockMovement> findByProductId(UUID productId, Pageable pageable);

    List<StockMovement> findByLotId(UUID lotId);

    @Query("SELECT m FROM StockMovement m " +
           "WHERE m.product.id = :productId " +
           "AND m.createdAt BETWEEN :from AND :to " +
           "ORDER BY m.createdAt DESC")
    List<StockMovement> findByProductIdAndDateRange(
            @Param("productId") UUID productId,
            @Param("from") LocalDateTime from,
            @Param("to") LocalDateTime to);

    List<StockMovement> findByReferenceTypeAndReferenceId(
            String referenceType, UUID referenceId);

    @Query("SELECT m FROM StockMovement m WHERE m.type = :type ORDER BY m.createdAt DESC")
    Page<StockMovement> findByType(@Param("type") MovementType type, Pageable pageable);
}
