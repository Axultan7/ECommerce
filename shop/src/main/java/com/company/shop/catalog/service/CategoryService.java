package com.company.shop.catalog.service;

import com.company.shop.catalog.api.dto.CategoryRequest;
import com.company.shop.catalog.api.dto.CategoryResponse;
import com.company.shop.catalog.domain.Category;
import com.company.shop.catalog.repository.CategoryRepository;
import com.company.shop.common.exception.DuplicateEntityException;
import com.company.shop.common.exception.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class CategoryService {

    private final CategoryRepository categoryRepository;

    @Transactional
    public CategoryResponse create(CategoryRequest request) {
        if (categoryRepository.existsByName(request.getName())) {
            throw new DuplicateEntityException("Category", "name", request.getName());
        }

        Category category = Category.builder()
                .name(request.getName())
                .defaultUnit(request.getDefaultUnit())
                .description(request.getDescription())
                .build();

        category = categoryRepository.save(category);
        log.info("Created category: {}", category.getName());

        return mapToResponse(category);
    }

    @Transactional
    public CategoryResponse update(UUID id, CategoryRequest request) {
        Category category = findEntityById(id);

        if (!category.getName().equals(request.getName())
                && categoryRepository.existsByName(request.getName())) {
            throw new DuplicateEntityException("Category", "name", request.getName());
        }

        category.setName(request.getName());
        category.setDefaultUnit(request.getDefaultUnit());
        category.setDescription(request.getDescription());

        category = categoryRepository.save(category);
        log.info("Updated category: {}", category.getName());

        return mapToResponse(category);
    }

    @Transactional(readOnly = true)
    public CategoryResponse findById(UUID id) {
        return mapToResponse(findEntityById(id));
    }

    @Transactional(readOnly = true)
    public Category findEntityById(UUID id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Category", id));
    }

    @Transactional(readOnly = true)
    public Page<CategoryResponse> findAll(Pageable pageable) {
        return categoryRepository.findAll(pageable)
                .map(this::mapToResponse);
    }

    @Transactional
    public void delete(UUID id) {
        Category category = findEntityById(id);
        categoryRepository.delete(category);
        log.info("Deleted category: {}", category.getName());
    }

    private CategoryResponse mapToResponse(Category category) {
        return CategoryResponse.builder()
                .id(category.getId())
                .name(category.getName())
                .defaultUnit(category.getDefaultUnit())
                .description(category.getDescription())
                .createdAt(category.getCreatedAt())
                .build();
    }
}
