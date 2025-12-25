import { UnitType } from '@/types/catalog'

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount)
}

export const formatDate = (dateString: string): string => {
  return new Intl.DateTimeFormat('ru-RU', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(dateString))
}

export const formatDateTime = (dateString: string): string => {
  return new Intl.DateTimeFormat('ru-RU', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(dateString))
}

export const formatQuantity = (quantity: number, unit: UnitType): string => {
  const unitLabels: Record<UnitType, string> = {
    PIECE: 'шт.',
    KILOGRAM: 'кг',
    LITER: 'л',
    METER: 'м',
    SQUARE_METER: 'м²',
    CUBIC_METER: 'м³',
    HOUR: 'ч',
  }

  const formatted = unit === 'PIECE'
    ? Math.floor(quantity).toString()
    : quantity.toFixed(3).replace(/\.?0+$/, '')

  return `${formatted} ${unitLabels[unit]}`
}

export const getUnitLabel = (unit: UnitType): string => {
  const labels: Record<UnitType, string> = {
    PIECE: 'Штуки',
    KILOGRAM: 'Килограммы',
    LITER: 'Литры',
    METER: 'Метры',
    SQUARE_METER: 'Кв. метры',
    CUBIC_METER: 'Куб. метры',
    HOUR: 'Часы',
  }
  return labels[unit]
}

export const getUnitShortLabel = (unit: UnitType): string => {
  const labels: Record<UnitType, string> = {
    PIECE: 'шт.',
    KILOGRAM: 'кг',
    LITER: 'л',
    METER: 'м',
    SQUARE_METER: 'м²',
    CUBIC_METER: 'м³',
    HOUR: 'ч',
  }
  return labels[unit]
}
