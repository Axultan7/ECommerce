import client from './client'
import {
  Notification,
  NotificationSettings,
  NotificationSettingsRequest,
} from '@/types/notifications'
import { Page } from '@/types/common'

interface NotificationListResponse {
  content: Page<Notification>
  unreadCount: number
}

export const notificationsApi = {
  getAll: async (
    unreadOnly = false,
    page = 0,
    size = 20
  ): Promise<{ notifications: Page<Notification>; unreadCount: number }> => {
    const response = await client.get<NotificationListResponse>('/notifications', {
      params: { unreadOnly, page, size, sort: 'createdAt,desc' },
    })
    return {
      notifications: response.data.content,
      unreadCount: response.data.unreadCount,
    }
  },

  markAsRead: async (id: string): Promise<Notification> => {
    const response = await client.put<Notification>(`/notifications/${id}/read`)
    return response.data
  },

  // Admin endpoints
  getSettings: async (): Promise<NotificationSettings> => {
    const response = await client.get<NotificationSettings>('/admin/notifications/settings')
    return response.data
  },

  updateSettings: async (data: NotificationSettingsRequest): Promise<NotificationSettings> => {
    const response = await client.put<NotificationSettings>('/admin/notifications/settings', data)
    return response.data
  },
}
