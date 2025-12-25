package com.company.shop.notifications.service;

import com.company.shop.catalog.domain.Product;
import com.company.shop.common.exception.EntityNotFoundException;
import com.company.shop.inventory.domain.InventoryLot;
import com.company.shop.notifications.api.dto.NotificationResponse;
import com.company.shop.notifications.api.dto.NotificationSettingsRequest;
import com.company.shop.notifications.api.dto.NotificationSettingsResponse;
import com.company.shop.notifications.domain.Notification;
import com.company.shop.notifications.domain.NotificationSettings;
import com.company.shop.notifications.domain.NotificationType;
import com.company.shop.notifications.repository.NotificationRepository;
import com.company.shop.notifications.repository.NotificationSettingsRepository;
import com.company.shop.users.domain.Role;
import com.company.shop.users.domain.User;
import com.company.shop.users.service.UserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.temporal.WeekFields;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final NotificationSettingsRepository settingsRepository;
    private final UserService userService;

    @Transactional(readOnly = true)
    public Page<NotificationResponse> getNotifications(boolean unreadOnly, Pageable pageable) {
        User currentUser = userService.getCurrentUser();

        Page<Notification> notifications;
        if (unreadOnly) {
            notifications = notificationRepository
                    .findUnreadByUserIdOrRole(currentUser.getId(), currentUser.getRole(), pageable);
        } else {
            notifications = notificationRepository
                    .findByUserIdOrRole(currentUser.getId(), currentUser.getRole(), pageable);
        }

        return notifications.map(this::mapToResponse);
    }

    @Transactional(readOnly = true)
    public long getUnreadCount() {
        User currentUser = userService.getCurrentUser();
        return notificationRepository.countUnreadByUserIdOrRole(
                currentUser.getId(), currentUser.getRole());
    }

    @Transactional
    public NotificationResponse markAsRead(UUID notificationId) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new EntityNotFoundException("Notification", notificationId));

        notification.markAsRead();
        notification = notificationRepository.save(notification);

        return mapToResponse(notification);
    }

    @Transactional
    public void createExpirationNotification(InventoryLot lot) {
        Product product = lot.getProduct();
        String idempotencyKey = generateIdempotencyKey(
                lot.getId(),
                NotificationType.EXPIRING_SOON,
                LocalDate.now().get(WeekFields.ISO.weekOfYear()));

        if (notificationRepository.existsByIdempotencyKey(idempotencyKey)) {
            log.debug("Notification already exists for lot {} this week", lot.getId());
            return;
        }

        Notification notification = Notification.builder()
                .type(NotificationType.EXPIRING_SOON)
                .title("Истекает срок годности")
                .message(String.format(
                        "Партия товара '%s' (SKU: %s) истекает %s. " +
                        "Остаток: %s %s",
                        product.getName(),
                        product.getSku(),
                        lot.getExpirationDate(),
                        lot.getQuantityAvailable(),
                        product.getUnit()))
                .recipientRole(Role.MANAGER)
                .idempotencyKey(idempotencyKey)
                .build();

        notificationRepository.save(notification);
        log.info("Created expiration notification for lot {}", lot.getId());
    }

    @Transactional
    public void createExpiredNotification(InventoryLot lot) {
        Product product = lot.getProduct();
        String idempotencyKey = generateIdempotencyKey(
                lot.getId(),
                NotificationType.EXPIRED,
                LocalDate.now().get(WeekFields.ISO.weekOfYear()));

        if (notificationRepository.existsByIdempotencyKey(idempotencyKey)) {
            return;
        }

        Notification notification = Notification.builder()
                .type(NotificationType.EXPIRED)
                .title("Срок годности истёк")
                .message(String.format(
                        "Партия товара '%s' (SKU: %s) просрочена. " +
                        "Срок годности: %s. Остаток: %s %s",
                        product.getName(),
                        product.getSku(),
                        lot.getExpirationDate(),
                        lot.getQuantityAvailable(),
                        product.getUnit()))
                .recipientRole(Role.MANAGER)
                .idempotencyKey(idempotencyKey)
                .build();

        notificationRepository.save(notification);
        log.info("Created expired notification for lot {}", lot.getId());
    }

    @Transactional
    public void createLowStockNotification(Product product, BigDecimal currentStock) {
        String idempotencyKey = generateIdempotencyKey(
                product.getId(),
                NotificationType.LOW_STOCK,
                LocalDate.now().get(WeekFields.ISO.weekOfYear()));

        if (notificationRepository.existsByIdempotencyKey(idempotencyKey)) {
            return;
        }

        BigDecimal missing = product.getReorderPoint().subtract(currentStock);

        Notification notification = Notification.builder()
                .type(NotificationType.LOW_STOCK)
                .title("Низкий остаток")
                .message(String.format(
                        "Товар '%s' (SKU: %s) требует пополнения. " +
                        "Текущий остаток: %s %s, точка дозаказа: %s. " +
                        "Необходимо заказать минимум: %s %s",
                        product.getName(),
                        product.getSku(),
                        currentStock,
                        product.getUnit(),
                        product.getReorderPoint(),
                        missing.max(BigDecimal.ZERO),
                        product.getUnit()))
                .recipientRole(Role.MANAGER)
                .idempotencyKey(idempotencyKey)
                .build();

        notificationRepository.save(notification);
        log.info("Created low stock notification for product {}", product.getSku());
    }

    @Transactional(readOnly = true)
    public NotificationSettingsResponse getSettings() {
        NotificationSettings settings = getOrCreateSettings();
        return mapSettingsToResponse(settings);
    }

    @Transactional
    public NotificationSettingsResponse updateSettings(NotificationSettingsRequest request) {
        NotificationSettings settings = getOrCreateSettings();

        settings.setDaysBeforeExpiration(request.getDaysBeforeExpiration());
        settings.setEnabled(request.getEnabled());
        if (request.getChannel() != null) {
            settings.setChannel(request.getChannel());
        }

        settings = settingsRepository.save(settings);
        log.info("Updated notification settings: daysBeforeExpiration={}, enabled={}",
                settings.getDaysBeforeExpiration(), settings.isEnabled());

        return mapSettingsToResponse(settings);
    }

    @Transactional
    public NotificationSettings getOrCreateSettings() {
        return settingsRepository.findGlobalSettings()
                .orElseGet(() -> settingsRepository.save(
                        NotificationSettings.builder().build()));
    }

    private String generateIdempotencyKey(UUID entityId, NotificationType type, int weekOfYear) {
        return String.format("%s:%s:%d", entityId, type, weekOfYear);
    }

    private NotificationResponse mapToResponse(Notification notification) {
        return NotificationResponse.builder()
                .id(notification.getId())
                .type(notification.getType())
                .title(notification.getTitle())
                .message(notification.getMessage())
                .createdAt(notification.getCreatedAt())
                .readAt(notification.getReadAt())
                .read(notification.isRead())
                .build();
    }

    private NotificationSettingsResponse mapSettingsToResponse(NotificationSettings settings) {
        return NotificationSettingsResponse.builder()
                .id(settings.getId())
                .daysBeforeExpiration(settings.getDaysBeforeExpiration())
                .enabled(settings.isEnabled())
                .channel(settings.getChannel())
                .build();
    }
}
