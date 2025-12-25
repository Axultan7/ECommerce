package com.company.shop.orders.service;

import com.company.shop.catalog.domain.Product;
import com.company.shop.catalog.service.ProductService;
import com.company.shop.common.exception.BusinessException;
import com.company.shop.common.exception.EntityNotFoundException;
import com.company.shop.common.validation.QuantityValidationService;
import com.company.shop.inventory.service.InventoryService;
import com.company.shop.orders.api.dto.OrderCreateRequest;
import com.company.shop.orders.api.dto.OrderItemRequest;
import com.company.shop.orders.api.dto.OrderItemResponse;
import com.company.shop.orders.api.dto.OrderResponse;
import com.company.shop.orders.api.dto.OrderSummaryResponse;
import com.company.shop.orders.domain.Order;
import com.company.shop.orders.domain.OrderItem;
import com.company.shop.orders.domain.OrderStatus;
import com.company.shop.orders.repository.OrderRepository;
import com.company.shop.users.domain.User;
import com.company.shop.users.service.UserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepository;
    private final ProductService productService;
    private final InventoryService inventoryService;
    private final UserService userService;
    private final QuantityValidationService quantityValidationService;

    @Transactional
    public OrderResponse createOrder(OrderCreateRequest request) {
        User customer = userService.getCurrentUser();

        Order order = Order.builder()
                .customer(customer)
                .status(OrderStatus.DRAFT)
                .build();

        for (OrderItemRequest itemRequest : request.getItems()) {
            Product product = productService.findEntityByIdWithCategory(itemRequest.getProductId());

            quantityValidationService.validateQuantity(
                    itemRequest.getQuantity(), product.getUnit());

            OrderItem item = OrderItem.builder()
                    .product(product)
                    .quantity(itemRequest.getQuantity())
                    .unitPrice(product.getPrice())
                    .build();

            order.addItem(item);
        }

        order = orderRepository.save(order);
        log.info("Created order {} for customer {}", order.getId(), customer.getEmail());

        return mapToResponse(order);
    }

    @Transactional
    public OrderResponse payOrder(UUID orderId) {
        Order order = findEntityByIdWithItems(orderId);
        User currentUser = userService.getCurrentUser();

        if (!order.getCustomer().getId().equals(currentUser.getId())
                && currentUser.getRole() != com.company.shop.users.domain.Role.ADMIN
                && currentUser.getRole() != com.company.shop.users.domain.Role.MANAGER) {
            throw new BusinessException("ACCESS_DENIED", "Нет доступа к этому заказу");
        }

        if (!order.isDraft()) {
            throw new BusinessException("ORDER_ALREADY_PROCESSED",
                    "Заказ уже обработан. Текущий статус: " + order.getStatus());
        }

        for (OrderItem item : order.getItems()) {
            inventoryService.reserveStock(
                    item.getProduct().getId(),
                    item.getQuantity(),
                    "ORDER",
                    order.getId());
        }

        order.setStatus(OrderStatus.PAID);
        order.setPaidAt(LocalDateTime.now());
        order = orderRepository.save(order);

        log.info("Order {} paid successfully", order.getId());

        return mapToResponse(order);
    }

    @Transactional
    public OrderResponse cancelOrder(UUID orderId) {
        Order order = findEntityByIdWithItems(orderId);
        User currentUser = userService.getCurrentUser();

        if (!order.getCustomer().getId().equals(currentUser.getId())
                && currentUser.getRole() != com.company.shop.users.domain.Role.ADMIN) {
            throw new BusinessException("ACCESS_DENIED", "Нет доступа к этому заказу");
        }

        if (order.isCancelled()) {
            throw new BusinessException("ORDER_ALREADY_CANCELLED", "Заказ уже отменён");
        }

        if (order.isPaid()) {
            for (OrderItem item : order.getItems()) {
                inventoryService.releaseStock(
                        item.getProduct().getId(),
                        item.getQuantity(),
                        "ORDER",
                        order.getId());
            }
        }

        order.setStatus(OrderStatus.CANCELLED);
        order = orderRepository.save(order);

        log.info("Order {} cancelled", order.getId());

        return mapToResponse(order);
    }

    @Transactional(readOnly = true)
    public OrderResponse findById(UUID orderId) {
        Order order = findEntityByIdWithItems(orderId);
        User currentUser = userService.getCurrentUser();

        if (!order.getCustomer().getId().equals(currentUser.getId())
                && currentUser.getRole() != com.company.shop.users.domain.Role.ADMIN
                && currentUser.getRole() != com.company.shop.users.domain.Role.MANAGER) {
            throw new BusinessException("ACCESS_DENIED", "Нет доступа к этому заказу");
        }

        return mapToResponse(order);
    }

    @Transactional(readOnly = true)
    public Page<OrderSummaryResponse> findCustomerOrders(Pageable pageable) {
        User customer = userService.getCurrentUser();
        return orderRepository.findByCustomerId(customer.getId(), pageable)
                .map(this::mapToSummary);
    }

    @Transactional(readOnly = true)
    public Page<OrderSummaryResponse> findAllOrders(OrderStatus status, Pageable pageable) {
        if (status != null) {
            return orderRepository.findByStatus(status, pageable)
                    .map(this::mapToSummary);
        }
        return orderRepository.findAll(pageable)
                .map(this::mapToSummary);
    }

    @Transactional(readOnly = true)
    public List<Order> findPaidOrdersByDateRange(LocalDateTime from, LocalDateTime to) {
        return orderRepository.findPaidOrdersByDateRange(OrderStatus.PAID, from, to);
    }

    private Order findEntityByIdWithItems(UUID id) {
        return orderRepository.findByIdWithItems(id)
                .orElseThrow(() -> new EntityNotFoundException("Order", id));
    }

    private OrderResponse mapToResponse(Order order) {
        List<OrderItemResponse> items = order.getItems().stream()
                .map(this::mapItemToResponse)
                .toList();

        return OrderResponse.builder()
                .id(order.getId())
                .customerId(order.getCustomer().getId())
                .customerName(order.getCustomer().getName())
                .status(order.getStatus())
                .items(items)
                .totalAmount(order.getTotalAmount())
                .createdAt(order.getCreatedAt())
                .paidAt(order.getPaidAt())
                .build();
    }

    private OrderItemResponse mapItemToResponse(OrderItem item) {
        Product product = item.getProduct();
        return OrderItemResponse.builder()
                .id(item.getId())
                .productId(product.getId())
                .productName(product.getName())
                .productSku(product.getSku())
                .quantity(item.getQuantity())
                .unitPrice(item.getUnitPrice())
                .subtotal(item.getSubtotal())
                .build();
    }

    private OrderSummaryResponse mapToSummary(Order order) {
        return OrderSummaryResponse.builder()
                .id(order.getId())
                .status(order.getStatus())
                .totalAmount(order.getTotalAmount())
                .itemsCount(order.getItems().size())
                .createdAt(order.getCreatedAt())
                .paidAt(order.getPaidAt())
                .build();
    }
}
