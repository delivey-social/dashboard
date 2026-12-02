import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { apiClient } from '#/api'
import { PedidoForm } from '#/components/pedidos/pedido-form'
import {
  getCurrentUserId,
  isPaymentMethod,
  normalizeMenu,
  normalizePedido,
} from '#/components/pedidos/pedido-form-utils'
import type { MetodoPagamento } from '#/components/pedidos/pedido-form-utils'
import { isOrderStatus } from '#/components/dashboard/order-status'
import type { OrderStatus } from '#/components/dashboard/order-status'
import { useDashboardData } from '#/hooks/use-dashboard-data'

export const Route = createFileRoute('/pedidos/manter/{-$id}')({
  component: RouteComponent,
})

function RouteComponent() {
  const { id } = Route.useParams()
  const isEditing = Boolean(id)
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { restaurants, restaurantsQuery } = useDashboardData()
  const [restaurantId, setRestaurantId] = useState('')
  const [quantities, setQuantities] = useState<Record<string, number>>({})
  const [status, setStatus] = useState<OrderStatus>('pending')
  const [paymentMethod, setPaymentMethod] = useState<MetodoPagamento>('PIX')
  const userId = getCurrentUserId()

  const pedidoQuery = useQuery({
    queryKey: ['pedido', id],
    queryFn: () =>
      apiClient.request('/pedido/{pedido_id}', 'get', {
        path: { pedido_id: id! },
      }),
    enabled: isEditing,
  })

  useEffect(() => {
    if (!pedidoQuery.data) return
    const pedido = normalizePedido(pedidoQuery.data)
    if (pedido.restaurantId) setRestaurantId(pedido.restaurantId)
    if (isOrderStatus(pedido.status)) setStatus(pedido.status)
    if (isPaymentMethod(pedido.paymentMethod)) {
      setPaymentMethod(pedido.paymentMethod)
    }
    setQuantities(pedido.quantities)
  }, [pedidoQuery.data])

  const menuQuery = useQuery({
    queryKey: ['restaurant-menu', restaurantId],
    queryFn: () =>
      apiClient.request('/menu/{restaurante_id}', 'get', {
        path: { restaurante_id: restaurantId },
      }),
    enabled: Boolean(restaurantId),
  })
  const menuItems = normalizeMenu(menuQuery.data)

  const savePedido = useMutation({
    mutationFn: () => {
      const body = {
        user_id: userId!,
        restaurant_id: restaurantId,
        items: menuItems
          .filter((item) => (quantities[item.id] ?? 0) > 0)
          .map((item) => ({
            product_id: item.id,
            quantity: quantities[item.id],
          })),
      }

      return isEditing
        ? apiClient.request('/pedido/{pedido_id}', 'put', {
            path: { pedido_id: id! },
            body: { ...body, status, metodo_pagamento: paymentMethod },
          })
        : apiClient.request('/pedido/', 'post', {
            body: { ...body, metodo_pagamento: paymentMethod },
          })
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['orders'] })
      await navigate({ to: '/pedidos' })
    },
  })

  const setQuantity = (itemId: string, quantity: number) => {
    setQuantities((current) => {
      const next = { ...current }
      if (quantity > 0) next[itemId] = quantity
      else delete next[itemId]
      return next
    })
  }

  const selectedItemCount = Object.values(quantities).reduce(
    (total, quantity) => total + quantity,
    0,
  )

  return (
    <PedidoForm
      isEditing={isEditing}
      restaurantId={restaurantId}
      restaurants={restaurants}
      restaurantsLoading={restaurantsQuery.isLoading}
      onRestaurantChange={(selectedRestaurantId) => {
        setRestaurantId(selectedRestaurantId)
        setQuantities({})
      }}
      userId={userId}
      paymentMethod={paymentMethod}
      onPaymentMethodChange={setPaymentMethod}
      status={status}
      onStatusChange={setStatus}
      menuItems={menuItems}
      menuLoading={menuQuery.isLoading}
      menuError={Boolean(menuQuery.error)}
      quantities={quantities}
      onQuantityChange={setQuantity}
      selectedItemCount={selectedItemCount}
      saveError={Boolean(savePedido.error)}
      saving={savePedido.isPending}
      onSubmit={(event) => {
        event.preventDefault()
        if (!restaurantId || !userId || selectedItemCount === 0) return
        savePedido.mutate()
      }}
    />
  )
}
