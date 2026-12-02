export type MenuItem = {
  id: string
  name: string
  price: string
}

export function getRestaurantName(data: unknown): string {
  return getString(asRecord(data), 'nome', 'name') ?? ''
}

export function getRestaurantId(data: unknown): string | null {
  return getString(asRecord(data), 'id', 'restaurante_id')
}

export function getMenuItemId(data: unknown): string | null {
  const record = asRecord(data)
  return (
    getString(asRecord(record.item), 'id', 'item_id') ??
    getString(record, 'id', 'item_id')
  )
}

export function normalizeMenu(data: unknown): MenuItem[] {
  const record = asRecord(data)
  const collection = Array.isArray(data)
    ? data
    : (record.items ??
      record.menu ??
      record.cardapio ??
      record.menu_items ??
      record.itens ??
      (getString(record, 'id', 'item_id', 'nome', 'name') ? [record] : []))

  if (!Array.isArray(collection)) return []

  return collection.map((item, index) => {
    const itemRecord = asRecord(item)
    return {
      id: getString(itemRecord, 'id', 'item_id') ?? `menu-item-${index}`,
      name: getString(itemRecord, 'nome', 'name') ?? 'Item sem nome',
      price: getString(itemRecord, 'preco', 'price') ?? '—',
    }
  })
}

export function formatBRLFromCents(value: string) {
  const cents = Number(value)
  if (!Number.isFinite(cents) || cents === 0) return ''

  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(cents / 100)
}

function asRecord(value: unknown): Record<string, unknown> {
  return typeof value === 'object' && value !== null
    ? (value as Record<string, unknown>)
    : {}
}

function getString(data: Record<string, unknown>, ...keys: string[]) {
  for (const key of keys) {
    if (typeof data[key] === 'string' || typeof data[key] === 'number') {
      return String(data[key])
    }
  }
  return null
}
