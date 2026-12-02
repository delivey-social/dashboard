import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '#/api'
import { formatBRLFromCents, getMenuItemId } from './restaurant-form-utils'
import type { MenuItem } from './restaurant-form-utils'

type MenuItemFormModalProps = {
  restaurantId: string
  editingItem: MenuItem | null
  onClose: () => void
}

export function MenuItemFormModal({
  restaurantId,
  editingItem,
  onClose,
}: MenuItemFormModalProps) {
  const queryClient = useQueryClient()
  const [itemName, setItemName] = useState(editingItem?.name ?? '')
  const [itemPrice, setItemPrice] = useState(editingItem?.price ?? '')
  const [itemImageFile, setItemImageFile] = useState<File | null>(null)
  const [itemImagePreview, setItemImagePreview] = useState<string | null>(null)

  const saveMenuItem = useMutation({
    mutationFn: async () => {
      const body = { nome: itemName.trim(), preco: Number(itemPrice) }
      const response = await (editingItem
        ? apiClient.request('/menu/{restaurante_id}/{item_id}', 'put', {
            path: {
              restaurante_id: restaurantId,
              item_id: editingItem.id,
            },
            body,
          })
        : apiClient.request('/menu/{restaurante_id}', 'post', {
            path: { restaurante_id: restaurantId },
            body,
          }))
      const itemId = editingItem?.id ?? getMenuItemId(response)
      if (itemImageFile && !itemId) {
        throw new Error('O item foi salvo, mas seu ID não foi retornado.')
      }
      if (itemImageFile && itemId) {
        const formData = new FormData()
        formData.append('file', itemImageFile)
        await apiClient.request(
          '/menu/{restaurante_id}/{item_id}/image',
          'put',
          {
            path: {
              restaurante_id: restaurantId,
              item_id: itemId,
            },
            body: formData,
          },
        )
      }
      return response
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ['restaurant-menu', restaurantId],
      })
      onClose()
    },
  })

  return (
    <div
      className="fixed inset-0 z-30 grid place-items-center bg-slate-950/30 px-5"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <form
        onSubmit={(event) => {
          event.preventDefault()
          if (!itemName.trim() || !itemPrice) return
          saveMenuItem.mutate()
        }}
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-xl sm:p-6"
      >
        <h3 className="text-lg font-semibold text-slate-900">
          {editingItem ? 'Editar item do menu' : 'Novo item do menu'}
        </h3>
        <p className="mt-1 text-sm text-slate-500">
          {editingItem
            ? 'Atualize os dados deste item do menu.'
            : 'Adicione um item disponível para os clientes.'}
        </p>

        <label
          htmlFor="menu-item-image"
          className="mt-6 flex cursor-pointer items-center gap-4 rounded-xl border border-dashed border-orange-200 bg-[#fffaf8] p-3 transition hover:border-[#ff6048]"
        >
          <span className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-xl bg-[#fff0ec] text-[#e9513b]">
            {itemImagePreview ? (
              <img
                src={itemImagePreview}
                alt="Pré-visualização do item"
                className="size-full object-cover"
              />
            ) : (
              <ImageIcon />
            )}
          </span>
          <span>
            <span className="block text-sm font-medium text-slate-700">
              Imagem do item
            </span>
            <span className="mt-1 block text-xs text-slate-400">
              Clique para {itemImagePreview ? 'alterar' : 'adicionar'}
            </span>
          </span>
        </label>
        <input
          id="menu-item-image"
          type="file"
          accept="image/*"
          onChange={(event) => {
            const file = event.target.files?.[0] ?? null
            setItemImageFile(file)
            setItemImagePreview(file ? URL.createObjectURL(file) : null)
          }}
          className="sr-only"
        />

        <label
          htmlFor="menu-item-name"
          className="mt-4 block text-sm font-medium text-slate-700"
        >
          Nome do item
        </label>
        <input
          id="menu-item-name"
          type="text"
          value={itemName}
          onChange={(event) => setItemName(event.target.value)}
          required
          className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-[#ff6048] focus:ring-2 focus:ring-orange-100"
        />

        <label
          htmlFor="menu-item-price"
          className="mt-4 block text-sm font-medium text-slate-700"
        >
          Preço
        </label>
        <input
          id="menu-item-price"
          type="text"
          inputMode="decimal"
          value={formatBRLFromCents(itemPrice)}
          onChange={(event) =>
            setItemPrice(event.target.value.replace(/\D/g, ''))
          }
          required
          className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-[#ff6048] focus:ring-2 focus:ring-orange-100"
        />

        {saveMenuItem.error && (
          <p className="mt-4 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
            {saveMenuItem.error instanceof Error
              ? saveMenuItem.error.message
              : 'Não foi possível criar o item.'}
          </p>
        )}

        <div className="mt-7 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-500 transition hover:bg-slate-50 hover:text-slate-800"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={saveMenuItem.isPending || !itemName.trim() || !itemPrice}
            className="rounded-xl bg-[#ff6048] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#e9513b] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saveMenuItem.isPending
              ? 'Salvando...'
              : editingItem
                ? 'Salvar alterações'
                : 'Adicionar item'}
          </button>
        </div>
      </form>
    </div>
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
