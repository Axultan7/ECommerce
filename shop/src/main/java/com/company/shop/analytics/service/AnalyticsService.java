package com.company.shop.analytics.service;

import com.company.shop.analytics.api.dto.ReorderListResponse;
import com.company.shop.analytics.api.dto.TodayStatsResponse;
import com.company.shop.analytics.api.dto.TopProductsResponse;
import com.company.shop.catalog.domain.Product;
import com.company.shop.catalog.domain.UnitType;
import com.company.shop.catalog.service.ProductService;
import com.company.shop.inventory.service.InventoryService;
import com.company.shop.orders.domain.OrderStatus;
import com.company.shop.orders.repository.OrderItemRepository;
import com.company.shop.orders.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class AnalyticsService {

    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final ProductService productService;
    private final InventoryService inventoryService;

    @Transactional(readOnly = true)
    public TodayStatsResponse getTodayStats() {
        LocalDate today = LocalDate.now();
        LocalDateTime startOfDay = today.atStartOfDay();
        LocalDateTime endOfDay = today.atTime(LocalTime.MAX);

        long paidOrdersCount = orderRepository.countPaidOrdersByDateRange(
                OrderStatus.PAID, startOfDay, endOfDay);

        BigDecimal revenue = orderRepository.sumRevenueByDateRange(
                OrderStatus.PAID, startOfDay, endOfDay);

        BigDecimal soldUnits = orderItemRepository.sumSoldQuantityByDateRange(
                startOfDay, endOfDay);

        return TodayStatsResponse.builder()
                .date(today)
                .paidOrdersCount(paidOrdersCount)
                .soldUnits(soldUnits != null ? soldUnits : BigDecimal.ZERO)
                .revenue(revenue != null ? revenue : BigDecimal.ZERO)
                .build();
    }

    @Transactional(readOnly = true)
    public ReorderListResponse getReorderList() {
        List<Product> lowStockProducts = productService.findLowStockProducts();

        List<ReorderListResponse.ReorderItem> items = new ArrayList<>();

        for (Product product : lowStockProducts) {
            BigDecimal currentStock = inventoryService.getTotalStock(product.getId());
            BigDecimal missing = product.getReorderPoint().subtract(currentStock);

            items.add(ReorderListResponse.ReorderItem.builder()
                    .productId(product.getId())
                    .sku(product.getSku())
                    .name(product.getName())
                    .currentStock(currentStock)
                    .reorderPoint(product.getReorderPoint())
                    .missingAmount(missing.max(BigDecimal.ZERO))
                    .unit(product.getUnit())
                    .build());
        }

        return ReorderListResponse.builder()
                .items(items)
                .build();
    }

    @Transactional(readOnly = true)
    public TopProductsResponse getTopProducts(LocalDate from, LocalDate to, int limit) {
        if (from == null) {
            from = LocalDate.now().minusDays(30);
        }
        if (to == null) {
            to = LocalDate.now();
        }
        if (limit <= 0 || limit > 100) {
            limit = 5;
        }

        LocalDateTime fromDateTime = from.atStartOfDay();
        LocalDateTime toDateTime = to.atTime(LocalTime.MAX);

        List<Object[]> results = orderItemRepository.findTopProductsByDateRange(
                fromDateTime, toDateTime, limit);

        List<TopProductsResponse.TopProduct> products = new ArrayList<>();
        int rank = 1;

        for (Object[] row : results) {
            products.add(TopProductsResponse.TopProduct.builder()
                    .rank(rank++)
                    .productId((UUID) row[0])
                    .sku((String) row[1])
                    .name((String) row[2])
                    .unit(UnitType.valueOf((String) row[3]))
                    .soldQuantity((BigDecimal) row[4])
                    .revenue((BigDecimal) row[5])
                    .build());
        }

        return TopProductsResponse.builder()
                .period(TopProductsResponse.Period.builder()
                        .from(from)
                        .to(to)
                        .build())
                .products(products)
                .build();
    }
}
