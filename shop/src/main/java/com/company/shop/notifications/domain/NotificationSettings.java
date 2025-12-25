package com.company.shop.notifications.domain;

import com.company.shop.common.domain.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "notification_settings")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class NotificationSettings extends BaseEntity {

    @Column(name = "days_before_expiration", nullable = false)
    @Builder.Default
    private Integer daysBeforeExpiration = 14;

    @Column(name = "enabled", nullable = false)
    @Builder.Default
    private boolean enabled = true;

    @Column(name = "channel", length = 50)
    @Builder.Default
    private String channel = "IN_APP";
}
