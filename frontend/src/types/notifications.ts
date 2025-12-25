export type NotificationType = 'EXPIRING_SOON' | 'EXPIRED' | 'LOW_STOCK'

export interface Notification {
  id: string
  type: NotificationType
  title: string
  message: string
  createdAt: string
  readAt?: string
  read: boolean
}

export interface NotificationListResponse {
  content: Notification[]
  totalElements: number
  totalPages: number
  unreadCount: number
}

export interface NotificationSettings {
  id: string
  daysBeforeExpiration: number
  enabled: boolean
  channel: string
}

export interface NotificationSettingsRequest {
  daysBeforeExpiration: number
  enabled: boolean
  channel?: string
}
