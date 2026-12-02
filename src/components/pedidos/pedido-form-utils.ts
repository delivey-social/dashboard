import type { components } from '#/api/types'

export type MetodoPagamento = components['schemas']['MetodoPagamento']

export type MenuItem = {
  id: string
  name: string
  price: string
}

export const PAYMENT_METHOD_OPTIONS = [{ value: 'PIX', label: 'PIX' }] satisfies {
  value: MetodoPagamento
  label: string
}[]

export function isPaymentMethod(value: string | null): value is MetodoPagamento {
  return PAYMENT_METHOD_OPTIONS.some((option) => option.value === value)
}

export function normalizePedido(data: unknown) {
  const pedido = asRecord(data)
  const quantities: Record<string, number> = {}

  asArray(pedido.items).forEach((item) => {
    const itemRecord = asRecord(item)
    const productId = getString(itemRecord, 'product_id', 'item_id', 'id')
    const quantity = getNumber(itemRecord, 'quantity', 'quantidade')
    if (productId && quantity) quantities[productId] = quantity
  })

  return {
    restaurantId: getString(pedido, 'restaurant_id', 'restaurante_id'),
    status: getString(pedido, 'status'),
    paymentMethod: getString(pedido, 'metodo_pagamento'),
    quantities,
  }
}

export function normalizeMenu(data: unknown): MenuItem[] {
  const record = asRecord(data)
  const collection = Array.isArray(data) ? data : asArray(record.itens)

  return collection.map((item, index) => {
    const itemRecord = asRecord(item)
    return {
      id: getString(itemRecord, 'id', 'item_id') ?? `menu-item-${index}`,
      name: getString(itemRecord, 'nome', 'name') ?? 'Item sem nome',
      price: getString(itemRecord, 'preco', 'price') ?? '—',
    }
  })
}

export function getCurrentUserId(): string | null {
  try {
    const token = sessionStorage.getItem('comida.access_token')
    if (!token) return null
    const payload = token.split('.')[1]
    const decoded = JSON.parse(
      decodeURIComponent(
        atob(payload.replace(/-/g, '+').replace(/_/g, '/'))
          .split('')
          .map(
            (character) =>
              `%${character.charCodeAt(0).toString(16).padStart(2, '0')}`,
          )
          .join(''),
      ),
    ) as Record<string, unknown>
    return getString(decoded, 'sub', 'user_id')
  } catch {
    return null
  }
}

export function formatPrice(value: string) {
  const cents = Number(value)
  if (!Number.isFinite(cents)) return value
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(cents / 100)
}

function asRecord(value: unknown): Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {}
}

function asArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : []
}

function getString(
  data: Record<string, unknown>,
  ...keys: string[]
): string | null {
  for (const key of keys) {
    const value = data[key]
    if (typeof value === 'string' || typeof value === 'number') {
      return String(value)
    }
  }
  return null
}

function getNumber(
  data: Record<string, unknown>,
  ...keys: string[]
): number | null {
  for (const key of keys) {
    const value = data[key]
    if (typeof value === 'number') return value
    if (typeof value === 'string' && value.trim()) {
      const parsed = Number(value)
      if (Number.isFinite(parsed)) return parsed
    }
  }
  return null
}
