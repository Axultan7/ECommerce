package com.company.shop.notifications.repository;

import com.company.shop.notifications.domain.NotificationSettings;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface NotificationSettingsRepository extends JpaRepository<NotificationSettings, UUID> {

    @Query("SELECT s FROM NotificationSettings s ORDER BY s.createdAt ASC LIMIT 1")
    Optional<NotificationSettings> findGlobalSettings();
}
