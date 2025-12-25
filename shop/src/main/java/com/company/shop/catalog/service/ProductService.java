package com.company.shop.catalog.service;

import com.company.shop.catalog.api.dto.ProductRequest;
import com.company.shop.catalog.api.dto.ProductResponse;
import com.company.shop.catalog.domain.Category;
import com.company.shop.catalog.domain.Product;
import com.company.shop.catalog.domain.UnitType;
import com.company.shop.catalog.repository.ProductRepository;
import com.company.shop.common.exception.DuplicateEntityException;
import com.company.shop.common.exception.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryService categoryService;

    @Transactional
    public ProductResponse create(ProductRequest request) {
        if (productRepository.existsBySku(request.getSku())) {
            throw new DuplicateEntityException("Product", "sku", request.getSku());
        }

        Category category = categoryService.findEntityById(request.getCategoryId());

        UnitType unit = request.getUnit() != null
                ? request.getUnit()
                : category.getDefaultUnit();

        Product product = Product.builder()
                .sku(request.getSku())
                .name(request.getName())
                .category(category)
                .unit(unit)
                .price(request.getPrice())
                .costPrice(request.getCostPrice())
                .description(request.getDescription())
                .images(request.getImages())
                .isActive(request.isActive())
                .reorderPoint(request.getReorderPoint())
                .build();

        product = productRepository.save(product);
        log.info("Created product: {} (SKU: {})", product.getName(), product.getSku());

        return mapToResponse(product);
    }

    @Transactional
    public ProductResponse update(UUID id, ProductRequest request) {
        Product product = findEntityById(id);

        if (!product.getSku().equals(request.getSku())
                && productRepository.existsBySku(request.getSku())) {
            throw new DuplicateEntityException("Product", "sku", request.getSku());
        }

        Category category = categoryService.findEntityById(request.getCategoryId());

        UnitType unit = request.getUnit() != null
                ? request.getUnit()
                : category.getDefaultUnit();

        product.setSku(request.getSku());
        product.setName(request.getName());
        product.setCategory(category);
        product.setUnit(unit);
        product.setPrice(request.getPrice());
        product.setCostPrice(request.getCostPrice());
        product.setDescription(request.getDescription());
        product.setImages(request.getImages());
        product.setActive(request.isActive());
        product.setReorderPoint(request.getReorderPoint());

        product = productRepository.save(product);
        log.info("Updated product: {} (SKU: {})", product.getName(), product.getSku());

        return mapToResponse(product);
    }

    @Transactional(readOnly = true)
    public ProductResponse findById(UUID id) {
        return mapToResponse(findEntityByIdWithCategory(id));
    }

    @Transactional(readOnly = true)
    public Product findEntityById(UUID id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Product", id));
    }

    @Transactional(readOnly = true)
    public Product findEntityByIdWithCategory(UUID id) {
        return productRepository.findByIdWithCategory(id)
                .orElseThrow(() -> new EntityNotFoundException("Product", id));
    }

    @Transactional(readOnly = true)
    public ProductResponse findBySku(String sku) {
        Product product = productRepository.findBySku(sku)
                .orElseThrow(() -> new EntityNotFoundException("Product", "sku", sku));
        return mapToResponse(product);
    }

    @Transactional(readOnly = true)
    public Page<ProductResponse> findByFilters(
            UUID categoryId,
            Boolean isActive,
            String search,
            Pageable pageable) {

        String searchPattern = search != null && !search.isBlank() ? search : "";

        return productRepository.findByFilters(categoryId, isActive, searchPattern, pageable)
                .map(this::mapToResponse);
    }

    @Transactional(readOnly = true)
    public List<Product> findLowStockProducts() {
        return productRepository.findLowStockProducts();
    }

    @Transactional(readOnly = true)
    public UnitType getUnitType(UUID productId) {
        Product product = findEntityById(productId);
        return product.getEffectiveUnit();
    }

    @Transactional
    public void deactivate(UUID id) {
        Product product = findEntityById(id);
        product.setActive(false);
        productRepository.save(product);
        log.info("Deactivated product: {}", product.getSku());
    }

    @Transactional
    public void activate(UUID id) {
        Product product = findEntityById(id);
        product.setActive(true);
        productRepository.save(product);
        log.info("Activated product: {}", product.getSku());
    }

    private ProductResponse mapToResponse(Product product) {
        return ProductResponse.builder()
                .id(product.getId())
                .sku(product.getSku())
                .name(product.getName())
                .categoryId(product.getCategory().getId())
                .categoryName(product.getCategory().getName())
                .unit(product.getUnit())
                .price(product.getPrice())
                .costPrice(product.getCostPrice())
                .description(product.getDescription())
                .images(product.getImages())
                .isActive(product.isActive())
                .reorderPoint(product.getReorderPoint())
                .createdAt(product.getCreatedAt())
                .build();
    }
}
