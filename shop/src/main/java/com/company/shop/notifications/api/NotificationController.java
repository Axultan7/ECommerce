package com.company.shop.notifications.api;

import com.company.shop.notifications.api.dto.NotificationListResponse;
import com.company.shop.notifications.api.dto.NotificationResponse;
import com.company.shop.notifications.api.dto.NotificationSettingsRequest;
import com.company.shop.notifications.api.dto.NotificationSettingsResponse;
import com.company.shop.notifications.service.NotificationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;

    @GetMapping("/notifications")
    public ResponseEntity<NotificationListResponse> getNotifications(
            @RequestParam(defaultValue = "false") boolean unreadOnly,
            @PageableDefault(size = 20, sort = "createdAt", direction = Sort.Direction.DESC)
            Pageable pageable) {

        NotificationListResponse response = NotificationListResponse.builder()
                .content(notificationService.getNotifications(unreadOnly, pageable))
                .unreadCount(notificationService.getUnreadCount())
                .build();

        return ResponseEntity.ok(response);
    }

    @PutMapping("/notifications/{id}/read")
    public ResponseEntity<NotificationResponse> markAsRead(@PathVariable UUID id) {
        return ResponseEntity.ok(notificationService.markAsRead(id));
    }

    // Админские эндпоинты для настроек
    @GetMapping("/admin/notifications/settings")
    public ResponseEntity<NotificationSettingsResponse> getSettings() {
        return ResponseEntity.ok(notificationService.getSettings());
    }

    @PutMapping("/admin/notifications/settings")
    public ResponseEntity<NotificationSettingsResponse> updateSettings(
            @Valid @RequestBody NotificationSettingsRequest request) {
        return ResponseEntity.ok(notificationService.updateSettings(request));
    }
}
