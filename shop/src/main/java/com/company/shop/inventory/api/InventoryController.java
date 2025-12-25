package com.company.shop.inventory.api;

import com.company.shop.inventory.api.dto.AdjustmentRequest;
import com.company.shop.inventory.api.dto.AdjustmentResponse;
import com.company.shop.inventory.api.dto.LotCreateRequest;
import com.company.shop.inventory.api.dto.LotResponse;
import com.company.shop.inventory.api.dto.ProductStockResponse;
import com.company.shop.inventory.service.InventoryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/admin/inventory")
@RequiredArgsConstructor
public class InventoryController {

    private final InventoryService inventoryService;

    @PostMapping("/lots")
    public ResponseEntity<LotResponse> createLot(
            @Valid @RequestBody LotCreateRequest request) {
        LotResponse response = inventoryService.createLot(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/lots/{id}")
    public ResponseEntity<LotResponse> getLot(@PathVariable UUID id) {
        return ResponseEntity.ok(inventoryService.findById(id));
    }

    @PostMapping("/adjust")
    public ResponseEntity<AdjustmentResponse> adjustStock(
            @Valid @RequestBody AdjustmentRequest request) {
        return ResponseEntity.ok(inventoryService.adjustStock(request));
    }

    @GetMapping("/products/{productId}/stock")
    public ResponseEntity<ProductStockResponse> getProductStock(
            @PathVariable UUID productId) {
        return ResponseEntity.ok(inventoryService.getProductStock(productId));
    }
}
