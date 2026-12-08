export function isSafeHttpUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl.trim())
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
  } catch {
    return false
  }
}

export interface ParsedDriveUrl {
  valid: boolean
  kind: 'file' | 'folder' | 'doc' | 'unknown'
  fileId?: string
  openUrl: string
  previewUrl?: string
}

const DRIVE_HOSTS = new Set(['drive.google.com', 'docs.google.com'])

export function parseGoogleDriveUrl(rawUrl: string): ParsedDriveUrl {
  const trimmed = rawUrl.trim()
  if (!isSafeHttpUrl(trimmed)) {
    return { valid: false, kind: 'unknown', openUrl: '' }
  }

  try {
    const url = new URL(trimmed)
    if (!DRIVE_HOSTS.has(url.hostname)) {
      return { valid: false, kind: 'unknown', openUrl: trimmed }
    }

    // Match /file/d/<id>/...
    const fileMatch = url.pathname.match(/\/file\/d\/([a-zA-Z0-9_-]+)/)
    if (fileMatch?.[1]) {
      const id = fileMatch[1]
      return {
        valid: true,
        kind: 'file',
        fileId: id,
        openUrl: trimmed,
        previewUrl: `https://drive.google.com/file/d/${id}/preview`,
      }
    }

    // Match ?id=<id>
    const queryId = url.searchParams.get('id')
    if (queryId && /^[a-zA-Z0-9_-]+$/.test(queryId)) {
      return {
        valid: true,
        kind: 'file',
        fileId: queryId,
        openUrl: trimmed,
        previewUrl: `https://drive.google.com/file/d/${queryId}/preview`,
      }
    }

    // Match Google Docs/Sheets/Slides /document/d/<id>, /spreadsheets/d/<id>, /presentation/d/<id>
    const docsMatch = url.pathname.match(/\/(document|spreadsheets|presentation)\/d\/([a-zA-Z0-9_-]+)/)
    if (docsMatch?.[1] && docsMatch?.[2]) {
      return {
        valid: true,
        kind: 'doc',
        fileId: docsMatch[2],
        openUrl: trimmed,
        previewUrl: `https://docs.google.com/${docsMatch[1]}/d/${docsMatch[2]}/preview`,
      }
    }

    // Match Google Drive folder /drive/folders/<id>
    const folderMatch = url.pathname.match(/\/folders\/([a-zA-Z0-9_-]+)/)
    if (folderMatch?.[1]) {
      return {
        valid: true,
        kind: 'folder',
        fileId: folderMatch[1],
        openUrl: trimmed,
        previewUrl: `https://drive.google.com/embeddedfolderview?id=${folderMatch[1]}#list`,
      }
    }

    return { valid: true, kind: 'unknown', openUrl: trimmed }
  } catch {
    return { valid: false, kind: 'unknown', openUrl: '' }
  }
}

export interface ParsedYouTubeUrl {
  valid: boolean
  openUrl: string
  embedUrl?: string
}

const YOUTUBE_HOSTS = new Set([
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'youtu.be',
  'www.youtube-nocookie.com',
])

export function parseYouTubeUrl(rawUrl: string): ParsedYouTubeUrl {
  const trimmed = rawUrl.trim()
  if (!isSafeHttpUrl(trimmed)) {
    return { valid: false, openUrl: '' }
  }

  try {
    const url = new URL(trimmed)
    if (!YOUTUBE_HOSTS.has(url.hostname)) {
      return { valid: false, openUrl: trimmed }
    }

    if (url.hostname === 'youtu.be') {
      const id = url.pathname.replace('/', '').split('/')[0]
      if (id && /^[a-zA-Z0-9_-]{6,}$/.test(id)) {
        return {
          valid: true,
          openUrl: trimmed,
          embedUrl: `https://www.youtube-nocookie.com/embed/${id}`,
        }
      }
    }

    const listId = url.searchParams.get('list')
    const videoId = url.searchParams.get('v')

    if (videoId && /^[a-zA-Z0-9_-]{6,}$/.test(videoId)) {
      return {
        valid: true,
        openUrl: trimmed,
        embedUrl: listId
          ? `https://www.youtube-nocookie.com/embed/${videoId}?list=${encodeURIComponent(listId)}`
          : `https://www.youtube-nocookie.com/embed/${videoId}`,
      }
    }

    if (listId && /^[a-zA-Z0-9_-]+$/.test(listId)) {
      return {
        valid: true,
        openUrl: trimmed,
        embedUrl: `https://www.youtube-nocookie.com/embed/videoseries?list=${encodeURIComponent(listId)}`,
      }
    }

    return { valid: true, openUrl: trimmed }
  } catch {
    return { valid: false, openUrl: '' }
  }
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
}

const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp'])
const MAX_IMAGE_BYTES = 1024 * 1024 // 1 MB

export function validateImageUpload(file: File): { valid: boolean; error?: string } {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return { valid: false, error: 'Only JPG, PNG, or WebP images are allowed.' }
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return {
      valid: false,
      error: `Image must be 1 MB or smaller (current: ${(file.size / (1024 * 1024)).toFixed(2)} MB).`,
    }
  }
  return { valid: true }
}
