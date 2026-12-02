import type { FormEvent } from 'react'
import { Link } from '@tanstack/react-router'
import { ChevronIcon } from '#/components/dashboard/icons'
import {
  isOrderStatus,
  ORDER_STATUS_OPTIONS,
} from '#/components/dashboard/order-status'
import type { OrderStatus } from '#/components/dashboard/order-status'
import {
  formatPrice,
  isPaymentMethod,
  PAYMENT_METHOD_OPTIONS,
} from './pedido-form-utils'
import type { MenuItem, MetodoPagamento } from './pedido-form-utils'

type PedidoFormProps = {
  isEditing: boolean
  restaurantId: string
  restaurants: { id: string; name: string }[]
  restaurantsLoading: boolean
  onRestaurantChange: (restaurantId: string) => void
  userId: string | null
  paymentMethod: MetodoPagamento
  onPaymentMethodChange: (paymentMethod: MetodoPagamento) => void
  status: OrderStatus
  onStatusChange: (status: OrderStatus) => void
  menuItems: MenuItem[]
  menuLoading: boolean
  menuError: boolean
  quantities: Record<string, number>
  onQuantityChange: (itemId: string, quantity: number) => void
  selectedItemCount: number
  saveError: boolean
  saving: boolean
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
}

export function PedidoForm({
  isEditing,
  restaurantId,
  restaurants,
  restaurantsLoading,
  onRestaurantChange,
  userId,
  paymentMethod,
  onPaymentMethodChange,
  status,
  onStatusChange,
  menuItems,
  menuLoading,
  menuError,
  quantities,
  onQuantityChange,
  selectedItemCount,
  saveError,
  saving,
  onSubmit,
}: PedidoFormProps) {
  return (
    <section className="max-w-2xl mx-auto">
      <Link
        to="/pedidos"
        className="mb-4 inline-block rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-500 transition hover:bg-slate-50 hover:text-slate-800"
      >
        ← Voltar
      </Link>

      <form
        onSubmit={onSubmit}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <div className="mb-6 flex items-start gap-4">
          <div>
            <p className="text-sm font-medium text-[#e9513b]">Operações</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight">
              {isEditing ? 'Editar pedido' : 'Novo pedido'}
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              {isEditing
                ? 'Atualize os dados do pedido registrado.'
                : 'Cadastre um novo pedido no sistema.'}
            </p>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="pedido-restaurant"
              className="text-sm font-medium text-slate-700"
            >
              Restaurante
            </label>
            <div className="relative mt-2">
              <select
                id="pedido-restaurant"
                value={restaurantId}
                onChange={(event) => onRestaurantChange(event.target.value)}
                required
                className="w-full appearance-none rounded-xl border border-slate-200 px-4 py-3 pr-10 text-sm text-slate-900 outline-none transition focus:border-[#ff6048] focus:ring-2 focus:ring-orange-100"
              >
                <option value="">
                  {restaurantsLoading
                    ? 'Carregando restaurantes...'
                    : 'Selecione um restaurante'}
                </option>
                {restaurants.map((restaurant) => (
                  <option key={restaurant.id} value={restaurant.id}>
                    {restaurant.name}
                  </option>
                ))}
              </select>
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-800">
                <ChevronIcon />
              </span>
            </div>
          </div>

          <div>
            <label
              htmlFor="pedido-user"
              className="text-sm font-medium text-slate-700"
            >
              Usuário
            </label>
            <div className="relative mt-2">
              <select
                id="pedido-user"
                value={userId ?? ''}
                disabled
                className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 pr-10 text-sm text-slate-500"
              >
                <option value={userId ?? ''}>
                  {userId ? 'Usuário atual' : 'Usuário não identificado'}
                </option>
              </select>
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500">
                <ChevronIcon />
              </span>
            </div>
          </div>
        </div>

        <div className="mt-5">
          <label
            htmlFor="pedido-payment-method"
            className="text-sm font-medium text-slate-700"
          >
            Método de pagamento
          </label>
          <div className="relative mt-2">
            <select
              id="pedido-payment-method"
              value={paymentMethod}
              onChange={(event) => {
                if (isPaymentMethod(event.target.value)) {
                  onPaymentMethodChange(event.target.value)
                }
              }}
              required
              className="w-full appearance-none rounded-xl border border-slate-200 px-4 py-3 pr-10 text-sm text-slate-900 outline-none transition focus:border-[#ff6048] focus:ring-2 focus:ring-orange-100"
            >
              {PAYMENT_METHOD_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-800">
              <ChevronIcon />
            </span>
          </div>
        </div>

        {isEditing && (
          <div className="mt-5">
            <label
              htmlFor="pedido-status"
              className="text-sm font-medium text-slate-700"
            >
              Status
            </label>
            <div className="relative mt-2">
              <select
                id="pedido-status"
                value={status}
                onChange={(event) => {
                  if (isOrderStatus(event.target.value)) {
                    onStatusChange(event.target.value)
                  }
                }}
                className="w-full appearance-none rounded-xl border border-slate-200 px-4 py-3 pr-10 text-sm text-slate-900 outline-none transition focus:border-[#ff6048] focus:ring-2 focus:ring-orange-100"
              >
                {ORDER_STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-800">
                <ChevronIcon />
              </span>
            </div>
          </div>
        )}

        <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-800">Itens</h2>
              <p className="mt-1 text-xs text-slate-400">
                Selecione os itens do menu e informe a quantidade.
              </p>
            </div>
            {selectedItemCount > 0 && (
              <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-[#e9513b]">
                {selectedItemCount} item{selectedItemCount === 1 ? '' : 's'}
              </span>
            )}
          </div>

          {!restaurantId ? (
            <p className="px-5 py-8 text-center text-sm text-slate-400">
              Selecione um restaurante para visualizar o menu.
            </p>
          ) : menuLoading ? (
            <div className="space-y-3 p-5">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-14 animate-pulse rounded-xl bg-slate-100"
                />
              ))}
            </div>
          ) : menuError ? (
            <p className="px-5 py-8 text-center text-sm text-red-600">
              Não foi possível carregar o menu.
            </p>
          ) : menuItems.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-slate-400">
              Este restaurante ainda não possui itens no menu.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {menuItems.map((item) => {
                const quantity = quantities[item.id] ?? 0
                return (
                  <div
                    key={item.id}
                    className="flex items-center gap-4 px-5 py-4"
                  >
                    <input
                      type="checkbox"
                      checked={quantity > 0}
                      onChange={(event) =>
                        onQuantityChange(
                          item.id,
                          event.target.checked ? 1 : 0,
                        )
                      }
                      className="size-4 accent-[#ff6048]"
                      aria-label={`Selecionar ${item.name}`}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-slate-800">
                        {item.name}
                      </p>
                      <p className="mt-1 text-xs text-[#e9513b]">
                        {formatPrice(item.price)}
                      </p>
                    </div>
                    <label className="flex items-center gap-2 text-xs text-slate-500">
                      Quantidade
                      <input
                        type="number"
                        min="1"
                        value={quantity || ''}
                        disabled={quantity === 0}
                        onChange={(event) =>
                          onQuantityChange(
                            item.id,
                            Math.max(1, Number(event.target.value) || 1),
                          )
                        }
                        className="w-20 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-[#ff6048] focus:ring-2 focus:ring-orange-100 disabled:bg-slate-50"
                      />
                    </label>
                  </div>
                )
              })}
            </div>
          )}
        </section>

        {saveError && (
          <p className="mt-4 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
            Não foi possível salvar o pedido.
          </p>
        )}

        <div className="mt-7 flex items-center justify-end gap-3">
          <Link
            to="/pedidos"
            className="rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-500 transition hover:bg-slate-50 hover:text-slate-800"
          >
            Cancelar
          </Link>
          <button
            type="submit"
            disabled={
              saving || !restaurantId || !userId || selectedItemCount === 0
            }
            className="rounded-xl bg-[#ff6048] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#e9513b] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving
              ? 'Salvando...'
              : isEditing
                ? 'Salvar alterações'
                : 'Cadastrar pedido'}
          </button>
        </div>
      </form>
    </section>
  )
}
