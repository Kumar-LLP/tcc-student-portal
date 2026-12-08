import { ChevronLeft, ChevronRight, Image as ImageIcon, Maximize2, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { CardGridSkeleton, EmptyState, ErrorState } from '../../components/ui/States'
import { useAsyncData } from '../../hooks/useAsyncData'
import { formatAdAndBsDate } from '../../lib/nepaliDate'
import { fetchPublishedGallery } from '../../lib/repository'
import { usePageSeo } from '../../lib/seo'

export function GalleryPage() {
  const [selectedAlbum, setSelectedAlbum] = useState('All')
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)

  usePageSeo({
    title: 'Gallery',
    description:
      'Campus albums, workshop snapshots, orientation events, and student community highlights.',
  })

  const { data, loading, error, reload: loadGallery } = useAsyncData(
    fetchPublishedGallery,
    'Unable to load gallery photos right now.',
  )
  const items = useMemo(() => data ?? [], [data])

  const albums = useMemo(
    () => ['All', ...Array.from(new Set(items.map((item) => item.album)))],
    [items],
  )

  const visibleItems = useMemo(
    () => (selectedAlbum === 'All' ? items : items.filter((item) => item.album === selectedAlbum)),
    [items, selectedAlbum],
  )

  useEffect(() => {
    if (lightboxIndex === null) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null)
      else if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % visibleItems.length))
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + visibleItems.length) % visibleItems.length,
        )
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [lightboxIndex, visibleItems.length])

  const activePhoto = lightboxIndex !== null ? visibleItems[lightboxIndex] ?? null : null

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--color-accent)]">
            <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
            Campus Moments · Sample Albums
          </span>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[var(--color-secondary)] sm:text-3xl">
            Photo Gallery
          </h1>
          <p className="mt-1 text-sm text-[var(--color-text-muted)]">
            Browse event albums, orientation highlights, and technical workshops. Click any photo
            to open the lightbox viewer.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter gallery by album">
          {albums.map((album) => (
            <button
              key={album}
              type="button"
              onClick={() => {
                setSelectedAlbum(album)
                setLightboxIndex(null)
              }}
              aria-pressed={selectedAlbum === album}
              className={[
                'rounded-xl px-3.5 py-1.5 text-xs font-bold transition-colors',
                selectedAlbum === album
                  ? 'bg-[var(--color-primary)] text-white'
                  : 'border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)] hover:border-[var(--color-primary)]',
              ].join(' ')}
            >
              {album}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <CardGridSkeleton count={6} />
      ) : error ? (
        <ErrorState message={error} onRetry={loadGallery} />
      ) : visibleItems.length === 0 ? (
        <EmptyState
          title="No photos in this album"
          description="Select All albums or check back after the next campus event."
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visibleItems.map((photo, idx) => {
            const dates = formatAdAndBsDate(photo.taken_date)
            return (
              <figure
                key={photo.id}
                className="academic-card group overflow-hidden rounded-2xl"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-[var(--color-bg)]">
                  <img
                    src={photo.image_url}
                    alt={photo.title}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(idx)}
                    aria-label={`Open ${photo.title} in lightbox`}
                    className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-lg bg-black/70 px-2.5 py-1.5 text-xs font-semibold text-white backdrop-blur-xs transition-colors hover:bg-[var(--color-primary)]"
                  >
                    <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>View</span>
                  </button>
                </div>

                <figcaption className="p-4">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="rounded-md bg-[var(--color-primary-soft)] px-2 py-0.5 font-bold text-[var(--color-primary)]">
                      {photo.album}
                    </span>
                    <span className="text-[var(--color-text-muted)]">
                      <span className="font-nepali" lang="ne">
                        {dates.bsNp}
                      </span>{' '}
                      · {dates.ad}
                    </span>
                  </div>
                  <h2 className="mt-2 text-sm font-bold text-[var(--color-text)]">
                    {photo.title}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--color-text-muted)]">
                    {photo.caption}
                  </p>
                </figcaption>
              </figure>
            )
          })}
        </div>
      )}

      {/* Accessible Lightbox Modal */}
      {activePhoto && lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 backdrop-blur-xs sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="lightbox-title"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="relative w-full max-w-4xl overflow-hidden rounded-2xl border border-white/15 bg-[var(--color-surface)] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[var(--color-border)] px-4 py-3">
              <div className="min-w-0">
                <h2
                  id="lightbox-title"
                  className="truncate text-sm font-bold text-[var(--color-text)] sm:text-base"
                >
                  {activePhoto.title}
                </h2>
                <p className="text-xs text-[var(--color-text-muted)]">
                  {activePhoto.album} · Photo {lightboxIndex + 1} of {visibleItems.length}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close lightbox"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--color-border)] text-[var(--color-text)] hover:bg-[var(--color-bg)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="relative bg-black">
              <img
                src={activePhoto.image_url}
                alt={activePhoto.title}
                className="mx-auto max-h-[70dvh] w-full object-contain"
              />

              {visibleItems.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex(
                        (lightboxIndex - 1 + visibleItems.length) % visibleItems.length,
                      )
                    }
                    aria-label="Previous photo"
                    className="absolute top-1/2 left-3 -translate-y-1/2 rounded-full bg-black/65 p-2.5 text-white hover:bg-[var(--color-primary)]"
                  >
                    <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setLightboxIndex((lightboxIndex + 1) % visibleItems.length)}
                    aria-label="Next photo"
                    className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full bg-black/65 p-2.5 text-white hover:bg-[var(--color-primary)]"
                  >
                    <ChevronRight className="h-5 w-5" aria-hidden="true" />
                  </button>
                </>
              )}
            </div>

            <div className="p-4 text-sm text-[var(--color-text-muted)]">{activePhoto.caption}</div>
          </div>
        </div>
      )}
    </div>
  )
}
