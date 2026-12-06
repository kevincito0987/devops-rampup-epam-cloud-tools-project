import { useState, type FormEvent } from 'react';
import type {
  AuthenticatedUserIdentity,
  PublicationItem,
  PublicationUpsertPayload,
} from '../types/catalog';
import {
  hasPublicationValidationErrors,
  INITIAL_PUBLICATION_FORM,
  isPublicationOwner,
  resolvePublicationIdentifier,
  validatePublicationForm,
  type PublicationValidationErrors,
} from '../viewModels/publicationViewModel';

interface PublicationsSectionViewProps {
  publications: PublicationItem[];
  publicationSearch: string;
  onPublicationSearchChange: (value: string) => void;
  currentUser?: AuthenticatedUserIdentity | null;
  sessionCreatedNames?: string[];
  isDark: boolean;
  onCreatePublication: (
    payload: PublicationUpsertPayload
  ) => Promise<PublicationItem>;
  onUpdatePublication: (
    identifier: string,
    originalName: string,
    payload: PublicationUpsertPayload
  ) => Promise<PublicationItem>;
  onDeletePublication: (
    identifier: string,
    publicationName: string
  ) => Promise<void>;
}

export function PublicationsSectionView({
  publications,
  publicationSearch,
  onPublicationSearchChange,
  currentUser,
  sessionCreatedNames = [],
  isDark,
  onCreatePublication,
  onUpdatePublication,
  onDeletePublication,
}: PublicationsSectionViewProps) {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTarget, setEditingTarget] = useState<{
    identifier: string;
    originalName: string;
  } | null>(null);

  const [name, setName] = useState(INITIAL_PUBLICATION_FORM.name);
  const [websiteUrl, setWebsiteUrl] = useState(
    INITIAL_PUBLICATION_FORM.websiteUrl
  );
  const [avatarUrl, setAvatarUrl] = useState(INITIAL_PUBLICATION_FORM.avatarUrl);
  const [fieldErrors, setFieldErrors] = useState<PublicationValidationErrors>(
    {}
  );
  const [actionError, setActionError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deletingKey, setDeletingKey] = useState<string | null>(null);

  const openCreateForm = () => {
    setEditingTarget(null);
    setName(INITIAL_PUBLICATION_FORM.name);
    setWebsiteUrl(INITIAL_PUBLICATION_FORM.websiteUrl);
    setAvatarUrl(INITIAL_PUBLICATION_FORM.avatarUrl);
    setFieldErrors({});
    setActionError(null);
    setIsFormOpen(true);
  };

  const openEditForm = (pub: PublicationItem) => {
    const identifier = resolvePublicationIdentifier(pub);
    setEditingTarget({ identifier, originalName: pub.name });
    setName(pub.name);
    setWebsiteUrl(pub.website_url ?? '');
    setAvatarUrl(pub.avatar_url ?? '');
    setFieldErrors({});
    setActionError(null);
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingTarget(null);
    setFieldErrors({});
    setActionError(null);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setActionError(null);

    const errors = validatePublicationForm({ name, websiteUrl, avatarUrl });
    setFieldErrors(errors);
    if (hasPublicationValidationErrors(errors)) return;

    const payload: PublicationUpsertPayload = {
      name: name.trim(),
      website_url: websiteUrl.trim() || null,
      avatar_url: avatarUrl.trim() || null,
    };

    setIsSubmitting(true);
    try {
      if (editingTarget) {
        await onUpdatePublication(
          editingTarget.identifier,
          editingTarget.originalName,
          payload
        );
      } else {
        await onCreatePublication(payload);
      }
      closeForm();
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'No se pudo guardar la publicación.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (pub: PublicationItem, rowKey: string) => {
    setActionError(null);
    const identifier = resolvePublicationIdentifier(pub);
    setDeletingKey(rowKey);
    try {
      await onDeletePublication(identifier, pub.name);
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'No se pudo eliminar la publicación.'
      );
    } finally {
      setDeletingKey(null);
    }
  };

  return (
    <section className="space-y-5">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <span
            className="text-xs font-semibold uppercase tracking-wider"
            style={{ color: 'var(--brand-secondary)' }}
          >
            Medios & Crítica
          </span>
          <h2 className="text-2xl font-bold tracking-tight">
            Publicaciones ({publications.length})
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <input
            type="search"
            value={publicationSearch}
            onChange={(e) => onPublicationSearchChange(e.target.value)}
            placeholder="Filtrar por medio, creador o rol..."
            className="px-3.5 py-2 rounded-xl text-sm border outline-none sm:w-72"
            style={{
              backgroundColor: 'var(--bg-surface)',
              color: 'var(--text-primary)',
              borderColor: 'var(--border-subtle)',
            }}
          />

          <button
            type="button"
            onClick={isFormOpen ? closeForm : openCreateForm}
            className="px-4 py-2 rounded-xl text-sm font-semibold shadow transition active:scale-95 cursor-pointer"
            style={{
              backgroundColor: isFormOpen
                ? 'var(--bg-surface)'
                : 'var(--brand-primary)',
              color: isFormOpen
                ? 'var(--text-primary)'
                : isDark
                  ? '#090b0e'
                  : '#ffffff',
              border: isFormOpen ? '1px solid var(--border-subtle)' : 'none',
            }}
          >
            {isFormOpen ? '✕ Cerrar formulario' : '+ Nueva publicación'}
          </button>
        </div>
      </div>

      {actionError && !isFormOpen && (
        <div
          role="alert"
          className="p-3.5 rounded-xl text-xs border"
          style={{
            backgroundColor: 'rgba(239, 68, 68, 0.12)',
            borderColor: 'rgba(239, 68, 68, 0.45)',
            color: isDark ? '#fca5a5' : '#b91c1c',
          }}
        >
          {actionError}
        </div>
      )}

      {/* Formulario Crear / Editar publicación propia */}
      {isFormOpen && (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="p-5 sm:p-6 rounded-2xl border space-y-4 shadow-md"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold">
              {editingTarget
                ? `Editar publicación: ${editingTarget.originalName}`
                : 'Crear nueva publicación'}
            </h3>
            <span
              className="text-xs font-mono"
              style={{ color: 'var(--text-secondary)' }}
            >
              {editingTarget
                ? 'PATCH /api/publications/{id}'
                : 'POST /api/publications'}
            </span>
          </div>

          {actionError && (
            <div
              role="alert"
              className="p-3 rounded-xl text-xs border"
              style={{
                backgroundColor: 'rgba(239, 68, 68, 0.12)',
                borderColor: 'rgba(239, 68, 68, 0.45)',
                color: isDark ? '#fca5a5' : '#b91c1c',
              }}
            >
              {actionError}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5">
                Nombre del medio *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (fieldErrors.name) {
                    setFieldErrors((prev) => ({ ...prev, name: undefined }));
                  }
                }}
                placeholder="Ej. CineRadar"
                disabled={isSubmitting}
                className="w-full px-3.5 py-2 rounded-xl text-sm border outline-none"
                style={{
                  backgroundColor: 'var(--bg-accent-soft)',
                  color: 'var(--text-primary)',
                  borderColor: fieldErrors.name
                    ? '#ef4444'
                    : 'var(--border-subtle)',
                }}
              />
              {fieldErrors.name && (
                <p className="mt-1 text-xs text-red-400">{fieldErrors.name}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">
                Sitio web (opcional)
              </label>
              <input
                type="url"
                value={websiteUrl}
                onChange={(e) => {
                  setWebsiteUrl(e.target.value);
                  if (fieldErrors.websiteUrl) {
                    setFieldErrors((prev) => ({
                      ...prev,
                      websiteUrl: undefined,
                    }));
                  }
                }}
                placeholder="https://medio.example.com"
                disabled={isSubmitting}
                className="w-full px-3.5 py-2 rounded-xl text-sm border outline-none"
                style={{
                  backgroundColor: 'var(--bg-accent-soft)',
                  color: 'var(--text-primary)',
                  borderColor: fieldErrors.websiteUrl
                    ? '#ef4444'
                    : 'var(--border-subtle)',
                }}
              />
              {fieldErrors.websiteUrl && (
                <p className="mt-1 text-xs text-red-400">
                  {fieldErrors.websiteUrl}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">
                URL de logo / avatar (opcional)
              </label>
              <input
                type="url"
                value={avatarUrl}
                onChange={(e) => {
                  setAvatarUrl(e.target.value);
                  if (fieldErrors.avatarUrl) {
                    setFieldErrors((prev) => ({
                      ...prev,
                      avatarUrl: undefined,
                    }));
                  }
                }}
                placeholder="https://medio.example.com/logo.png"
                disabled={isSubmitting}
                className="w-full px-3.5 py-2 rounded-xl text-sm border outline-none"
                style={{
                  backgroundColor: 'var(--bg-accent-soft)',
                  color: 'var(--text-primary)',
                  borderColor: fieldErrors.avatarUrl
                    ? '#ef4444'
                    : 'var(--border-subtle)',
                }}
              />
              {fieldErrors.avatarUrl && (
                <p className="mt-1 text-xs text-red-400">
                  {fieldErrors.avatarUrl}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={closeForm}
              disabled={isSubmitting}
              className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border cursor-pointer"
              style={{
                backgroundColor: 'var(--bg-accent-soft)',
                color: 'var(--text-secondary)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              Cancelar
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold shadow transition active:scale-95 disabled:opacity-60 cursor-pointer"
              style={{
                backgroundColor: 'var(--brand-primary)',
                color: isDark ? '#090b0e' : '#ffffff',
              }}
            >
              {isSubmitting
                ? 'Guardando...'
                : editingTarget
                  ? 'Guardar cambios'
                  : 'Publicar medio'}
            </button>
          </div>
        </form>
      )}

      {publications.length === 0 ? (
        <div
          className="p-8 rounded-2xl border text-center text-sm"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-secondary)',
          }}
        >
          No hay publicaciones que coincidan con tu búsqueda.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {publications.map((pub, idx) => {
            const rowKey = `${pub.id ?? 'pub'}-${pub.name}-${idx}`;
            const isOwner =
              isPublicationOwner(pub, currentUser) ||
              sessionCreatedNames.includes(pub.name);
            const creatorName =
              pub.creator?.display_name ??
              pub.creator_name ??
              'Autor no especificado';
            const creatorRole = pub.creator?.role;
            const creatorEmail = pub.creator?.email;
            const creatorAvatar =
              pub.creator?.avatar_url ?? pub.creator_avatar_url;
            const wasUpdated =
              Boolean(pub.updated_at) &&
              Boolean(pub.created_at) &&
              pub.updated_at !== pub.created_at;

            return (
              <article
                key={rowKey}
                className="p-5 rounded-2xl border flex flex-col justify-between gap-4 transition-colors duration-200 shadow-sm"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <div className="flex items-start gap-4">
                  <div
                    className="w-14 h-14 rounded-xl border overflow-hidden shrink-0 flex items-center justify-center font-bold text-base"
                    style={{
                      backgroundColor: 'var(--bg-accent-soft)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--brand-primary)',
                    }}
                  >
                    {pub.avatar_url ? (
                      <img
                        src={pub.avatar_url}
                        alt={pub.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      pub.name.slice(0, 2).toUpperCase()
                    )}
                  </div>

                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-base font-bold truncate">
                        {pub.name}
                      </h3>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {isOwner && (
                          <span
                            className="px-2 py-0.5 rounded-full text-[11px] font-semibold border"
                            style={{
                              backgroundColor: 'var(--bg-accent-soft)',
                              color: 'var(--brand-primary)',
                              borderColor: 'var(--border-subtle)',
                            }}
                          >
                            Tuya
                          </span>
                        )}
                        {wasUpdated && (
                          <span
                            className="px-2 py-0.5 rounded-full text-[11px] font-medium border"
                            style={{
                              backgroundColor: 'var(--bg-accent-soft)',
                              color: 'var(--text-secondary)',
                              borderColor: 'var(--border-subtle)',
                            }}
                          >
                            Editada
                          </span>
                        )}
                      </div>
                    </div>

                    <p
                      className="text-xs"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {pub.created_at
                        ? `Publicada el ${new Date(pub.created_at).toLocaleDateString('es-CO')} · ${new Date(pub.created_at).toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' })}`
                        : `Publicación #${idx + 1}`}
                    </p>

                    {pub.website_url && (
                      <a
                        href={pub.website_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-block text-xs font-semibold hover:underline truncate max-w-full pt-0.5"
                        style={{ color: 'var(--brand-primary)' }}
                      >
                        {pub.website_url} ↗
                      </a>
                    )}
                  </div>
                </div>

                {/* Pie de tarjeta: creador + acciones si es el creador */}
                <div
                  className="pt-3 border-t flex items-center justify-between gap-3"
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className="w-8 h-8 rounded-full border overflow-hidden shrink-0 flex items-center justify-center text-xs font-bold"
                      style={{
                        backgroundColor: 'var(--bg-accent-soft)',
                        borderColor: 'var(--border-subtle)',
                        color: 'var(--brand-secondary)',
                      }}
                    >
                      {creatorAvatar ? (
                        <img
                          src={creatorAvatar}
                          alt={creatorName}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        creatorName.slice(0, 2).toUpperCase()
                      )}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold truncate">
                          {creatorName}
                        </span>
                        {creatorRole && (
                          <span
                            className="px-2 py-0.5 rounded text-[11px] font-mono capitalize shrink-0"
                            style={{
                              backgroundColor: 'var(--bg-accent-soft)',
                              color: 'var(--brand-primary)',
                            }}
                          >
                            {creatorRole}
                          </span>
                        )}
                      </div>
                      {creatorEmail && (
                        <p
                          className="text-[11px] truncate"
                          style={{ color: 'var(--text-secondary)' }}
                        >
                          {creatorEmail}
                        </p>
                      )}
                    </div>
                  </div>

                  {isOwner && (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditForm(pub)}
                        className="px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer"
                        style={{
                          backgroundColor: 'var(--bg-accent-soft)',
                          color: 'var(--text-primary)',
                          borderColor: 'var(--border-subtle)',
                        }}
                      >
                        Editar
                      </button>

                      <button
                        type="button"
                        disabled={deletingKey === rowKey}
                        onClick={() => void handleDelete(pub, rowKey)}
                        className="px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition disabled:opacity-50 cursor-pointer"
                        style={{
                          backgroundColor: 'rgba(239, 68, 68, 0.12)',
                          color: isDark ? '#fca5a5' : '#b91c1c',
                          borderColor: 'rgba(239, 68, 68, 0.35)',
                        }}
                      >
                        {deletingKey === rowKey ? 'Borrando...' : 'Eliminar'}
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}