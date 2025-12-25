package com.company.shop.catalog.repository;

import com.company.shop.catalog.domain.Product;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ProductRepository extends JpaRepository<Product, UUID> {

    Optional<Product> findBySku(String sku);

    boolean existsBySku(String sku);

    Page<Product> findByCategoryId(UUID categoryId, Pageable pageable);

    Page<Product> findByIsActive(boolean isActive, Pageable pageable);

    Page<Product> findByCategoryIdAndIsActive(UUID categoryId, boolean isActive, Pageable pageable);

    @Query(value = """
            SELECT p.* FROM products p
            WHERE (CAST(:categoryId AS UUID) IS NULL OR p.category_id = :categoryId)
            AND (CAST(:isActive AS BOOLEAN) IS NULL OR p.is_active = :isActive)
            AND (LOWER(p.name) LIKE LOWER(CONCAT('%', :search, '%'))
                 OR LOWER(p.sku) LIKE LOWER(CONCAT('%', :search, '%')))
            """,
           countQuery = """
            SELECT COUNT(*) FROM products p
            WHERE (CAST(:categoryId AS UUID) IS NULL OR p.category_id = :categoryId)
            AND (CAST(:isActive AS BOOLEAN) IS NULL OR p.is_active = :isActive)
            AND (LOWER(p.name) LIKE LOWER(CONCAT('%', :search, '%'))
                 OR LOWER(p.sku) LIKE LOWER(CONCAT('%', :search, '%')))
            """,
           nativeQuery = true)
    Page<Product> findByFilters(
            @Param("categoryId") UUID categoryId,
            @Param("isActive") Boolean isActive,
            @Param("search") String search,
            Pageable pageable);

    @Query("SELECT p FROM Product p LEFT JOIN FETCH p.category WHERE p.id = :id")
    Optional<Product> findByIdWithCategory(@Param("id") UUID id);

    @Query("SELECT p FROM Product p WHERE p.isActive = true")
    List<Product> findAllActive();

    @Query(value = """
        SELECT p.* FROM products p
        LEFT JOIN (
            SELECT product_id, SUM(quantity_available) as total_stock
            FROM inventory_lots
            GROUP BY product_id
        ) s ON p.id = s.product_id
        WHERE p.is_active = true
        AND COALESCE(s.total_stock, 0) <= p.reorder_point
        """, nativeQuery = true)
    List<Product> findLowStockProducts();
}
