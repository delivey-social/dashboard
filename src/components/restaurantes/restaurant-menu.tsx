import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { apiClient } from '#/api'
import { DeleteMenuItemDialog } from './delete-menu-item-dialog'
import { MenuItemFormModal } from './menu-item-form-modal'
import { formatBRLFromCents, normalizeMenu } from './restaurant-form-utils'
import type { MenuItem } from './restaurant-form-utils'

type RestaurantMenuProps = {
  available: boolean
  restaurantId?: string
}

export function RestaurantMenu({
  available,
  restaurantId,
}: RestaurantMenuProps) {
  const menuQuery = useQuery({
    queryKey: ['restaurant-menu', restaurantId],
    queryFn: () =>
      apiClient.request('/menu/{restaurante_id}', 'get', {
        path: { restaurante_id: restaurantId! },
      }),
    enabled: available,
    select: normalizeMenu,
  })
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null)
  const [deletingItem, setDeletingItem] = useState<MenuItem | null>(null)

  const closeItemModal = () => {
    setIsModalOpen(false)
    setEditingItem(null)
  }

  return (
    <>
      <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-5 sm:px-6">
          <div>
            <h2 className="font-semibold">Menu</h2>
            <p className="mt-1 text-xs text-slate-500">
              Itens disponíveis neste restaurante.
            </p>
          </div>
          {available && (
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="rounded-xl bg-[#ff6048] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#e9513b]"
            >
              Novo item
            </button>
          )}
        </div>

        {!available ? (
          <p className="px-5 py-8 text-center text-sm text-slate-400 sm:px-6">
            Salve o restaurante para visualizar o menu.
          </p>
        ) : menuQuery.isLoading ? (
          <div className="space-y-3 p-5 sm:p-6">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-14 animate-pulse rounded-xl bg-slate-100"
              />
            ))}
          </div>
        ) : menuQuery.error ? (
          <p className="px-5 py-8 text-center text-sm text-red-600 sm:px-6">
            Não foi possível carregar o menu.
          </p>
        ) : menuQuery.data && menuQuery.data.length > 0 ? (
          <div className="divide-y divide-slate-100">
            {menuQuery.data.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-4 px-5 py-4 transition hover:bg-slate-50 sm:px-6"
              >
                <button
                  type="button"
                  onClick={() => {
                    setEditingItem(item)
                    setIsModalOpen(true)
                  }}
                  className="flex min-w-0 flex-1 cursor-pointer items-center justify-between gap-4 text-left"
                >
                  {restaurantId && (
                    <MenuItemImage
                      restaurantId={restaurantId}
                      itemId={item.id}
                      itemName={item.name}
                    />
                  )}
                  <p className="truncate text-sm font-medium text-slate-800">
                    {item.name}
                  </p>
                  <p className="shrink-0 text-sm font-semibold text-[#e9513b]">
                    {formatBRLFromCents(item.price)}
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => setDeletingItem(item)}
                  aria-label={`Excluir ${item.name}`}
                  title="Excluir item"
                  className="shrink-0 cursor-pointer rounded-lg p-2 text-red-500 transition hover:bg-red-50 hover:text-red-700"
                >
                  <TrashIcon />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="px-5 py-8 text-center text-sm text-slate-400 sm:px-6">
            Ainda não há itens cadastrados neste menu.
          </p>
        )}
      </section>

      {isModalOpen && restaurantId && (
        <MenuItemFormModal
          restaurantId={restaurantId}
          editingItem={editingItem}
          onClose={closeItemModal}
        />
      )}

      {deletingItem && restaurantId && (
        <DeleteMenuItemDialog
          restaurantId={restaurantId}
          item={deletingItem}
          onClose={() => setDeletingItem(null)}
        />
      )}
    </>
  )
}

function MenuItemImage({
  restaurantId,
  itemId,
  itemName,
}: {
  restaurantId: string
  itemId: string
  itemName: string
}) {
  const imageQuery = useQuery({
    queryKey: ['menu-item-image', restaurantId, itemId],
    queryFn: () =>
      apiClient.request('/menu/{restaurante_id}/{item_id}/image', 'get', {
        path: { restaurante_id: restaurantId, item_id: itemId },
      }),
  })
  const [imageUrl, setImageUrl] = useState<string | null>(null)

  useEffect(() => {
    if (!(imageQuery.data instanceof Blob)) {
      setImageUrl(null)
      return
    }

    const url = URL.createObjectURL(imageQuery.data)
    setImageUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [imageQuery.data])

  return (
    <span className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-xl bg-[#fff0ec] text-[#e9513b]">
      {imageUrl ? (
        <img
          src={imageUrl}
          alt={`Imagem de ${itemName}`}
          className="size-full object-cover"
        />
      ) : (
        <ImageIcon />
      )}
    </span>
  )
}

function ImageIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      className="size-5"
      aria-hidden="true"
    >
      <rect x="3.5" y="4.5" width="17" height="15" rx="2" />
      <circle cx="8.5" cy="9" r="1.5" />
      <path d="m4.5 17 4.5-4 3 2.5 2-2 5.5 4.5" />
    </svg>
  )
}

function TrashIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      className="size-4"
      aria-hidden="true"
    >
      <path d="M4.5 6.5h11M8 3.5h4l.7 3H7.3l.7-3Z" />
      <path
        d="m6 6.5.6 10h6.8l.6-10M8.5 9.5v4.5M11.5 9.5v4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
