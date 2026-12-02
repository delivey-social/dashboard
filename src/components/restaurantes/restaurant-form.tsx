import type { FormEvent } from 'react'
import { Link } from '@tanstack/react-router'
import { StoreIcon } from '#/components/dashboard/icons'

type RestaurantFormProps = {
  isEditing: boolean
  name: string
  onNameChange: (name: string) => void
  logoPreview: string | null
  onLogoSelect: (file: File | null) => void
  errorMessage: string | null
  saving: boolean
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
}

export function RestaurantForm({
  isEditing,
  name,
  onNameChange,
  logoPreview,
  onLogoSelect,
  errorMessage,
  saving,
  onSubmit,
}: RestaurantFormProps) {
  return (
    <section className="max-w-2xl mx-auto">
      <button
        type="button"
        onClick={() => window.history.back()}
        className="mb-4 rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-500 transition hover:bg-slate-50 hover:text-slate-800"
      >
        ← Voltar
      </button>
      <form
        onSubmit={onSubmit}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <div className="mb-6">
          <p className="text-sm font-medium text-[#e9513b]">Parceiros</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">
            {isEditing ? 'Editar restaurante' : 'Novo restaurante'}
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            {isEditing
              ? 'Atualize os dados do restaurante cadastrado.'
              : 'Cadastre um restaurante para adicioná-lo à sua rede.'}
          </p>
        </div>

        <div className="mb-6 flex flex-col items-center text-center">
          <label
            htmlFor="restaurant-logo"
            className="grid size-28 cursor-pointer place-items-center overflow-hidden rounded-3xl border-2 border-dashed border-orange-200 bg-[#fff0ec] text-[#e9513b] transition hover:border-[#ff6048] hover:bg-orange-50"
          >
            {logoPreview ? (
              <img
                src={logoPreview}
                alt="Pré-visualização da logo"
                className="size-full object-cover"
              />
            ) : (
              <StoreIcon />
            )}
          </label>
          <input
            id="restaurant-logo"
            name="logo"
            type="file"
            accept="image/*"
            onChange={(event) => {
              onLogoSelect(event.target.files?.[0] ?? null)
            }}
            className="sr-only"
          />
          <p className="mt-2 text-xs text-slate-400">
            Clique para {logoPreview ? 'alterar a' : 'adicionar uma'} logo
          </p>
        </div>

        <div className="max-w-xl">
          <label
            htmlFor="restaurant-name"
            className="text-sm font-medium text-slate-700"
          >
            Nome do restaurante
          </label>
          <input
            id="restaurant-name"
            name="nome"
            type="text"
            value={name}
            onChange={(event) => onNameChange(event.target.value)}
            placeholder="Ex.: Restaurante Comida"
            required
            className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#ff6048] focus:ring-2 focus:ring-orange-100"
          />
        </div>

        {errorMessage && (
          <p className="mt-4 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
            {errorMessage}
          </p>
        )}

        <div className="mt-7 flex items-center justify-end gap-3">
          <Link
            to="/restaurantes"
            className="rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-500 transition hover:bg-slate-50 hover:text-slate-800"
          >
            Cancelar
          </Link>
          <button
            type="submit"
            disabled={saving || !name.trim()}
            className="rounded-xl bg-[#ff6048] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#e9513b] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving
              ? 'Salvando...'
              : isEditing
                ? 'Salvar alterações'
                : 'Cadastrar restaurante'}
          </button>
        </div>
      </form>
    </section>
  )
}
