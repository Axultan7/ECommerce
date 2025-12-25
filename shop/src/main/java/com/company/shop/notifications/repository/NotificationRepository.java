package com.company.shop.notifications.repository;

import com.company.shop.notifications.domain.Notification;
import com.company.shop.notifications.domain.NotificationType;
import com.company.shop.users.domain.Role;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, UUID> {

    @Query("SELECT n FROM Notification n WHERE " +
           "(n.recipientUser.id = :userId OR n.recipientRole = :role) " +
           "ORDER BY n.createdAt DESC")
    Page<Notification> findByUserIdOrRole(
            @Param("userId") UUID userId,
            @Param("role") Role role,
            Pageable pageable);

    @Query("SELECT n FROM Notification n WHERE " +
           "(n.recipientUser.id = :userId OR n.recipientRole = :role) " +
           "AND n.readAt IS NULL " +
           "ORDER BY n.createdAt DESC")
    List<Notification> findUnreadByUserIdOrRole(
            @Param("userId") UUID userId,
            @Param("role") Role role);

    @Query("SELECT n FROM Notification n WHERE " +
           "(n.recipientUser.id = :userId OR n.recipientRole = :role) " +
           "AND n.readAt IS NULL " +
           "ORDER BY n.createdAt DESC")
    Page<Notification> findUnreadByUserIdOrRole(
            @Param("userId") UUID userId,
            @Param("role") Role role,
            Pageable pageable);

    @Query("SELECT COUNT(n) FROM Notification n WHERE " +
           "(n.recipientUser.id = :userId OR n.recipientRole = :role) " +
           "AND n.readAt IS NULL")
    long countUnreadByUserIdOrRole(
            @Param("userId") UUID userId,
            @Param("role") Role role);

    boolean existsByIdempotencyKey(String idempotencyKey);

    List<Notification> findByType(NotificationType type);
}
