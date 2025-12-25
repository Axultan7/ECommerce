package com.company.shop.notifications.scheduler;

import com.company.shop.catalog.domain.Product;
import com.company.shop.catalog.service.ProductService;
import com.company.shop.inventory.domain.InventoryLot;
import com.company.shop.inventory.service.InventoryService;
import com.company.shop.notifications.domain.NotificationSettings;
import com.company.shop.notifications.service.NotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Slf4j
@Component
@RequiredArgsConstructor
public class ExpirationCheckScheduler {

    private final InventoryService inventoryService;
    private final ProductService productService;
    private final NotificationService notificationService;

    @Scheduled(cron = "${notifications.expiration.cron:0 0 8 * * *}")
    @Transactional
    public void checkExpiringLots() {
        log.info("Starting expiration check job...");

        NotificationSettings settings = notificationService.getOrCreateSettings();
        if (!settings.isEnabled()) {
            log.info("Notifications are disabled, skipping expiration check");
            return;
        }

        int daysThreshold = settings.getDaysBeforeExpiration();

        List<InventoryLot> expiringLots = inventoryService.findExpiringLots(daysThreshold);
        log.info("Found {} expiring lots", expiringLots.size());

        for (InventoryLot lot : expiringLots) {
            try {
                notificationService.createExpirationNotification(lot);
            } catch (Exception e) {
                log.error("Failed to create notification for lot {}: {}",
                        lot.getId(), e.getMessage());
            }
        }

        List<InventoryLot> expiredLots = inventoryService.findExpiredLots();
        log.info("Found {} expired lots", expiredLots.size());

        for (InventoryLot lot : expiredLots) {
            try {
                notificationService.createExpiredNotification(lot);
            } catch (Exception e) {
                log.error("Failed to create expired notification for lot {}: {}",
                        lot.getId(), e.getMessage());
            }
        }

        log.info("Expiration check job completed");
    }

    @Scheduled(cron = "${notifications.low-stock.cron:0 0 9 * * *}")
    @Transactional
    public void checkLowStock() {
        log.info("Starting low stock check job...");

        NotificationSettings settings = notificationService.getOrCreateSettings();
        if (!settings.isEnabled()) {
            log.info("Notifications are disabled, skipping low stock check");
            return;
        }

        List<Product> lowStockProducts = productService.findLowStockProducts();
        log.info("Found {} low stock products", lowStockProducts.size());

        for (Product product : lowStockProducts) {
            try {
                BigDecimal currentStock = inventoryService.getTotalStock(product.getId());
                notificationService.createLowStockNotification(product, currentStock);
            } catch (Exception e) {
                log.error("Failed to create low stock notification for product {}: {}",
                        product.getSku(), e.getMessage());
            }
        }

        log.info("Low stock check job completed");
    }
}
