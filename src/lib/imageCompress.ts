import { validateImageUpload } from './validators'

const MAX_BYTES = 1024 * 1024 // 1 MB
const MAX_DIMENSION = 1600

function loadImageElement(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(objectUrl)
      resolve(img)
    }
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      reject(new Error('Could not decode image file.'))
    }
    img.src = objectUrl
  })
}

function canvasToBlob(canvas: HTMLCanvasElement, mime: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mime, quality)
  })
}

/**
 * Validates image type (JPG, PNG, WebP) and compresses/resizes it client-side
 * so the resulting file never exceeds 1 MB before uploading to Supabase Storage.
 */
export async function compressImageUnder1MB(file: File): Promise<File> {
  const allowedTypes = new Set(['image/jpeg', 'image/png', 'image/webp'])
  if (!allowedTypes.has(file.type)) {
    throw new Error('Only JPG, PNG, or WebP images are allowed.')
  }

  // If already <= 1 MB and not overly huge, verify and return as-is or lightly optimize
  const img = await loadImageElement(file)
  let width = img.naturalWidth
  let height = img.naturalHeight

  if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
    const scale = Math.min(MAX_DIMENSION / width, MAX_DIMENSION / height)
    width = Math.max(1, Math.round(width * scale))
    height = Math.max(1, Math.round(height * scale))
  }

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas 2D context unavailable.')
  ctx.drawImage(img, 0, 0, width, height)

  const targetMime = file.type === 'image/png' ? 'image/webp' : file.type
  const ext = targetMime === 'image/webp' ? 'webp' : 'jpg'

  for (const quality of [0.84, 0.72, 0.58, 0.45]) {
    const blob = await canvasToBlob(canvas, targetMime, quality)
    if (blob && blob.size <= MAX_BYTES) {
      const baseName = file.name.replace(/\.[^.]+$/, '')
      const compressed = new File([blob], `${baseName}.${ext}`, { type: targetMime })
      const check = validateImageUpload(compressed)
      if (!check.valid) throw new Error(check.error || 'Image validation failed.')
      return compressed
    }
  }

  throw new Error('Could not compress image under 1 MB. Please choose a smaller image.')
}
