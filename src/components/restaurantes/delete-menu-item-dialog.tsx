import { useMutation, useQueryClient } from '@tanstack/react-query'
import { apiClient } from '#/api'
import type { MenuItem } from './restaurant-form-utils'

type DeleteMenuItemDialogProps = {
  restaurantId: string
  item: MenuItem
  onClose: () => void
}

export function DeleteMenuItemDialog({
  restaurantId,
  item,
  onClose,
}: DeleteMenuItemDialogProps) {
  const queryClient = useQueryClient()
  const deleteMenuItem = useMutation({
    mutationFn: () =>
      apiClient.request('/menu/{restaurante_id}/{item_id}', 'delete', {
        path: { restaurante_id: restaurantId, item_id: item.id },
      }),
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
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-menu-item-title"
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-xl sm:p-6"
      >
        <h3
          id="delete-menu-item-title"
          className="text-lg font-semibold text-slate-900"
        >
          Excluir item do menu?
        </h3>
        <p className="mt-2 text-sm text-slate-500">
          O item <strong>{item.name}</strong> será removido permanentemente.
        </p>

        {deleteMenuItem.error && (
          <p className="mt-4 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
            {deleteMenuItem.error instanceof Error
              ? deleteMenuItem.error.message
              : 'Não foi possível excluir o item.'}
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
            type="button"
            onClick={() => deleteMenuItem.mutate()}
            disabled={deleteMenuItem.isPending}
            className="rounded-xl bg-red-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {deleteMenuItem.isPending ? 'Excluindo...' : 'Excluir item'}
          </button>
        </div>
      </div>
    </div>
  )
}
