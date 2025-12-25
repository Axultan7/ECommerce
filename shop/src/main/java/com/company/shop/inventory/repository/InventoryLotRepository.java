package com.company.shop.inventory.repository;

import com.company.shop.inventory.domain.InventoryLot;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Repository
public interface InventoryLotRepository extends JpaRepository<InventoryLot, UUID> {

    List<InventoryLot> findByProductId(UUID productId);

    @Query("SELECT l FROM InventoryLot l " +
           "WHERE l.product.id = :productId " +
           "AND l.quantityAvailable > 0 " +
           "ORDER BY l.expirationDate ASC NULLS LAST, l.createdAt ASC")
    List<InventoryLot> findAvailableLotsFEFO(@Param("productId") UUID productId);

    @Query("SELECT COALESCE(SUM(l.quantityAvailable), 0) " +
           "FROM InventoryLot l WHERE l.product.id = :productId")
    BigDecimal getTotalStockByProductId(@Param("productId") UUID productId);

    @Query("SELECT l FROM InventoryLot l " +
           "WHERE l.expirationDate IS NOT NULL " +
           "AND l.expirationDate <= :threshold " +
           "AND l.quantityAvailable > 0")
    List<InventoryLot> findExpiringLots(@Param("threshold") LocalDate threshold);

    @Query("SELECT l FROM InventoryLot l " +
           "WHERE l.expirationDate IS NOT NULL " +
           "AND l.expirationDate < :today " +
           "AND l.quantityAvailable > 0")
    List<InventoryLot> findExpiredLots(@Param("today") LocalDate today);

    @Query("SELECT l FROM InventoryLot l LEFT JOIN FETCH l.product " +
           "WHERE l.quantityAvailable > 0")
    List<InventoryLot> findAllWithStock();
}
