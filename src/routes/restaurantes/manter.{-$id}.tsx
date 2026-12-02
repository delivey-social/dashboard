import { useEffect, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { apiClient } from '#/api'
import { RestaurantForm } from '#/components/restaurantes/restaurant-form'
import { RestaurantMenu } from '#/components/restaurantes/restaurant-menu'
import {
  getRestaurantId,
  getRestaurantName,
} from '#/components/restaurantes/restaurant-form-utils'

export const Route = createFileRoute('/restaurantes/manter/{-$id}')({
  component: RestaurantFormPage,
})

function RestaurantFormPage() {
  const { id } = Route.useParams()
  const isEditing = Boolean(id)
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const restaurantQuery = useQuery({
    queryKey: ['restaurant', id],
    queryFn: () =>
      apiClient.request('/restaurante/{restaurante_id}', 'get', {
        path: { restaurante_id: id! },
      }),
    enabled: isEditing,
  })
  const [name, setName] = useState('')
  const [logoFile, setLogoFile] = useState<File | null>(null)
  const [logoPreview, setLogoPreview] = useState<string | null>(null)

  useEffect(() => {
    if (restaurantQuery.data) {
      setName(getRestaurantName(restaurantQuery.data))
    }
  }, [restaurantQuery.data])

  const logoQuery = useQuery({
    queryKey: ['restaurant-logo', id],
    queryFn: () =>
      apiClient.request('/restaurante/{restaurante_id}/logo', 'get', {
        path: { restaurante_id: id! },
      }),
    enabled: isEditing,
  })

  useEffect(() => {
    if (!logoQuery.data) return
    if (logoQuery.data instanceof Blob) {
      const previewUrl = URL.createObjectURL(logoQuery.data)
      setLogoPreview(previewUrl)
      return () => URL.revokeObjectURL(previewUrl)
    }
    if (typeof logoQuery.data === 'string') setLogoPreview(logoQuery.data)
  }, [logoQuery.data])

  const saveRestaurant = useMutation({
    mutationFn: async () => {
      const response = isEditing
        ? await apiClient.request('/restaurante/{restaurante_id}', 'put', {
            path: { restaurante_id: id! },
            body: { nome: name.trim() },
          })
        : await apiClient.request('/restaurante/', 'post', {
            body: { nome: name.trim() },
          })
      const restaurantId = id ?? getRestaurantId(response)
      if (logoFile && !restaurantId) {
        throw new Error(
          'O restaurante foi criado, mas seu ID não foi retornado.',
        )
      }
      if (logoFile && restaurantId) {
        const formData = new FormData()
        formData.append('file', logoFile)
        await apiClient.request('/restaurante/{restaurante_id}/logo', 'put', {
          path: { restaurante_id: restaurantId },
          body: formData,
        })
      }
      return response
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['restaurants'] })
      await queryClient.invalidateQueries({ queryKey: ['restaurant', id] })
      await queryClient.invalidateQueries({ queryKey: ['restaurant-logo', id] })
      await navigate({ to: '/restaurantes' })
    },
  })

  if (isEditing && restaurantQuery.isLoading) {
    return null
  }

  if (isEditing && restaurantQuery.error) {
    return (
      <p className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
        Não foi possível carregar o restaurante.
      </p>
    )
  }

  return (
    <>
      <RestaurantForm
        isEditing={isEditing}
        name={name}
        onNameChange={setName}
        logoPreview={logoPreview}
        onLogoSelect={(file) => {
          setLogoFile(file)
          if (file) setLogoPreview(URL.createObjectURL(file))
        }}
        errorMessage={saveRestaurant.error?.message ?? null}
        saving={saveRestaurant.isPending}
        onSubmit={(event) => {
          event.preventDefault()
          if (!name.trim()) return
          saveRestaurant.mutate()
        }}
      />
      <RestaurantMenu available={isEditing} restaurantId={id} />
    </>
  )
}
