import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { notificationsApi } from '@/api/notifications'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { PageSpinner } from '@/components/ui/Spinner'
import toast from 'react-hot-toast'

const settingsSchema = z.object({
  daysBeforeExpiration: z.coerce.number().min(1).max(90),
  enabled: z.boolean(),
  channel: z.string().optional(),
})

type SettingsForm = z.infer<typeof settingsSchema>

export default function NotificationSettingsPage() {
  const queryClient = useQueryClient()

  const { data: settings, isLoading } = useQuery({
    queryKey: ['notification-settings'],
    queryFn: notificationsApi.getSettings,
  })

  const updateMutation = useMutation({
    mutationFn: notificationsApi.updateSettings,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notification-settings'] })
      toast.success('Настройки сохранены')
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Ошибка сохранения')
    },
  })

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SettingsForm>({
    resolver: zodResolver(settingsSchema),
    values: settings
      ? {
          daysBeforeExpiration: settings.daysBeforeExpiration,
          enabled: settings.enabled,
          channel: settings.channel,
        }
      : undefined,
  })

  if (isLoading) {
    return <PageSpinner />
  }

  const onSubmit = (data: SettingsForm) => {
    updateMutation.mutate(data)
  }

  return (
    <div className="max-w-xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Настройки уведомлений</h1>

      <Card>
        <CardHeader>
          <CardTitle>Параметры</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              id="daysBeforeExpiration"
              type="number"
              min={1}
              max={90}
              label="Предупреждать за N дней до истечения срока"
              error={errors.daysBeforeExpiration?.message}
              {...register('daysBeforeExpiration')}
            />

            <label className="flex items-center">
              <input
                type="checkbox"
                className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                {...register('enabled')}
              />
              <span className="ml-2 text-sm text-gray-700">Уведомления включены</span>
            </label>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Канал уведомлений
              </label>
              <select
                className="block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                {...register('channel')}
              >
                <option value="IN_APP">В приложении</option>
                <option value="EMAIL">Email</option>
              </select>
            </div>

            <div className="pt-4">
              <Button type="submit" isLoading={updateMutation.isPending}>
                Сохранить
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
