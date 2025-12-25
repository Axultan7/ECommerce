package com.company.shop.analytics.api;

import com.company.shop.analytics.api.dto.ReorderListResponse;
import com.company.shop.analytics.api.dto.TodayStatsResponse;
import com.company.shop.analytics.api.dto.TopProductsResponse;
import com.company.shop.analytics.service.AnalyticsService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;

@RestController
@RequestMapping("/admin/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final AnalyticsService analyticsService;

    @GetMapping("/today")
    public ResponseEntity<TodayStatsResponse> getTodayStats() {
        return ResponseEntity.ok(analyticsService.getTodayStats());
    }

    @GetMapping("/reorder")
    public ResponseEntity<ReorderListResponse> getReorderList() {
        return ResponseEntity.ok(analyticsService.getReorderList());
    }

    @GetMapping("/top-products")
    public ResponseEntity<TopProductsResponse> getTopProducts(
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(required = false) String period,
            @RequestParam(defaultValue = "5") int limit) {

        if (period != null) {
            to = LocalDate.now();
            from = switch (period.toLowerCase()) {
                case "7d" -> to.minusDays(7);
                case "30d" -> to.minusDays(30);
                case "90d" -> to.minusDays(90);
                default -> to.minusDays(30);
            };
        }

        return ResponseEntity.ok(analyticsService.getTopProducts(from, to, limit));
    }
}
