package com.company.shop.inventory.service;

import com.company.shop.catalog.domain.Product;
import com.company.shop.catalog.domain.UnitType;
import com.company.shop.catalog.service.ProductService;
import com.company.shop.common.exception.BusinessException;
import com.company.shop.common.exception.EntityNotFoundException;
import com.company.shop.common.exception.InsufficientStockException;
import com.company.shop.common.validation.QuantityValidationService;
import com.company.shop.inventory.api.dto.AdjustmentRequest;
import com.company.shop.inventory.api.dto.AdjustmentResponse;
import com.company.shop.inventory.api.dto.LotCreateRequest;
import com.company.shop.inventory.api.dto.LotResponse;
import com.company.shop.inventory.api.dto.ProductStockResponse;
import com.company.shop.inventory.domain.InventoryLot;
import com.company.shop.inventory.domain.MovementType;
import com.company.shop.inventory.domain.StockMovement;
import com.company.shop.inventory.repository.InventoryLotRepository;
import com.company.shop.inventory.repository.StockMovementRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class InventoryService {

    private final InventoryLotRepository lotRepository;
    private final StockMovementRepository movementRepository;
    private final ProductService productService;
    private final QuantityValidationService quantityValidationService;

    @Value("${notifications.expiration.days-before:14}")
    private int daysBeforeExpiration;

    @Transactional
    public LotResponse createLot(LotCreateRequest request) {
        Product product = productService.findEntityById(request.getProductId());

        quantityValidationService.validateQuantity(request.getQuantity(), product.getUnit());

        InventoryLot lot = InventoryLot.builder()
                .product(product)
                .quantityAvailable(request.getQuantity())
                .expirationDate(request.getExpirationDate())
                .manufacturedAt(request.getManufacturedAt())
                .purchasePrice(request.getPurchasePrice())
                .supplier(request.getSupplier())
                .build();

        lot = lotRepository.save(lot);

        createMovement(product, lot, MovementType.IN, request.getQuantity(),
                "Приход партии", null, null);

        log.info("Created lot {} for product {} with quantity {}",
                lot.getId(), product.getSku(), request.getQuantity());

        return mapToResponse(lot);
    }

    @Transactional
    public AdjustmentResponse adjustStock(AdjustmentRequest request) {
        InventoryLot lot = findLotById(request.getLotId());
        Product product = lot.getProduct();

        quantityValidationService.validateQuantityAllowZero(
                request.getNewQuantity(), product.getUnit());

        BigDecimal previousQuantity = lot.getQuantityAvailable();
        BigDecimal adjustment = request.getNewQuantity().subtract(previousQuantity);

        lot.setQuantityAvailable(request.getNewQuantity());
        lotRepository.save(lot);

        createMovement(product, lot, MovementType.ADJUSTMENT, adjustment,
                request.getReason(), null, null);

        log.info("Adjusted lot {} from {} to {} (delta: {})",
                lot.getId(), previousQuantity, request.getNewQuantity(), adjustment);

        return AdjustmentResponse.builder()
                .lotId(lot.getId())
                .previousQuantity(previousQuantity)
                .newQuantity(request.getNewQuantity())
                .adjustment(adjustment)
                .build();
    }

    @Transactional
    public void reserveStock(UUID productId, BigDecimal quantity,
                              String referenceType, UUID referenceId) {
        Product product = productService.findEntityById(productId);
        quantityValidationService.validateQuantity(quantity, product.getUnit());

        List<InventoryLot> lots = lotRepository.findAvailableLotsFEFO(productId);

        BigDecimal totalAvailable = lots.stream()
                .map(InventoryLot::getQuantityAvailable)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        if (totalAvailable.compareTo(quantity) < 0) {
            throw new InsufficientStockException(
                    product.getName(), quantity, totalAvailable);
        }

        BigDecimal remaining = quantity;

        for (InventoryLot lot : lots) {
            if (remaining.compareTo(BigDecimal.ZERO) <= 0) {
                break;
            }

            BigDecimal toDeduct = remaining.min(lot.getQuantityAvailable());
            lot.setQuantityAvailable(lot.getQuantityAvailable().subtract(toDeduct));
            lotRepository.save(lot);

            createMovement(product, lot, MovementType.OUT, toDeduct.negate(),
                    "Продажа", referenceType, referenceId);

            remaining = remaining.subtract(toDeduct);
        }

        log.info("Reserved {} of product {} for {} {}",
                quantity, product.getSku(), referenceType, referenceId);
    }

    @Transactional
    public void releaseStock(UUID productId, BigDecimal quantity,
                              String referenceType, UUID referenceId) {
        Product product = productService.findEntityById(productId);
        quantityValidationService.validateQuantity(quantity, product.getUnit());

        List<StockMovement> movements = movementRepository
                .findByReferenceTypeAndReferenceId(referenceType, referenceId);

        movements.stream()
                .filter(m -> m.getProduct().getId().equals(productId))
                .filter(m -> m.getType() == MovementType.OUT)
                .forEach(m -> {
                    if (m.getLot() != null) {
                        InventoryLot lot = m.getLot();
                        BigDecimal toReturn = m.getQuantityDelta().negate();
                        lot.setQuantityAvailable(lot.getQuantityAvailable().add(toReturn));
                        lotRepository.save(lot);

                        createMovement(product, lot, MovementType.RETURN, toReturn,
                                "Возврат", referenceType, referenceId);
                    }
                });

        log.info("Released stock for product {} from {} {}",
                product.getSku(), referenceType, referenceId);
    }

    @Transactional(readOnly = true)
    public BigDecimal getTotalStock(UUID productId) {
        return lotRepository.getTotalStockByProductId(productId);
    }

    @Transactional(readOnly = true)
    public ProductStockResponse getProductStock(UUID productId) {
        Product product = productService.findEntityByIdWithCategory(productId);
        List<InventoryLot> lots = lotRepository.findByProductId(productId);

        BigDecimal totalStock = lots.stream()
                .map(InventoryLot::getQuantityAvailable)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        List<ProductStockResponse.LotSummary> lotSummaries = lots.stream()
                .filter(InventoryLot::hasStock)
                .map(lot -> ProductStockResponse.LotSummary.builder()
                        .lotId(lot.getId())
                        .quantity(lot.getQuantityAvailable())
                        .expirationDate(lot.getExpirationDate())
                        .expired(lot.isExpired())
                        .expiringSoon(lot.isExpiringSoon(daysBeforeExpiration))
                        .build())
                .toList();

        return ProductStockResponse.builder()
                .productId(product.getId())
                .productName(product.getName())
                .productSku(product.getSku())
                .unit(product.getUnit())
                .totalStock(totalStock)
                .lots(lotSummaries)
                .build();
    }

    @Transactional(readOnly = true)
    public List<InventoryLot> findExpiringLots(int daysThreshold) {
        LocalDate threshold = LocalDate.now().plusDays(daysThreshold);
        return lotRepository.findExpiringLots(threshold);
    }

    @Transactional(readOnly = true)
    public List<InventoryLot> findExpiredLots() {
        return lotRepository.findExpiredLots(LocalDate.now());
    }

    @Transactional(readOnly = true)
    public LotResponse findById(UUID lotId) {
        return mapToResponse(findLotById(lotId));
    }

    private InventoryLot findLotById(UUID id) {
        return lotRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("InventoryLot", id));
    }

    private void createMovement(Product product, InventoryLot lot,
                                  MovementType type, BigDecimal quantityDelta,
                                  String reason, String referenceType, UUID referenceId) {
        StockMovement movement = StockMovement.builder()
                .product(product)
                .lot(lot)
                .type(type)
                .quantityDelta(quantityDelta)
                .reason(reason)
                .referenceType(referenceType)
                .referenceId(referenceId)
                .build();

        movementRepository.save(movement);
    }

    private LotResponse mapToResponse(InventoryLot lot) {
        Product product = lot.getProduct();
        return LotResponse.builder()
                .id(lot.getId())
                .productId(product.getId())
                .productName(product.getName())
                .productSku(product.getSku())
                .quantityAvailable(lot.getQuantityAvailable())
                .expirationDate(lot.getExpirationDate())
                .manufacturedAt(lot.getManufacturedAt())
                .purchasePrice(lot.getPurchasePrice())
                .supplier(lot.getSupplier())
                .createdAt(lot.getCreatedAt())
                .expired(lot.isExpired())
                .expiringSoon(lot.isExpiringSoon(daysBeforeExpiration))
                .build();
    }
}
