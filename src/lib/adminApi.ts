import { compressImageUnder1MB } from './imageCompress'
import { supabase } from './supabase'

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
}

export function requireSupabase() {
  if (!supabase) {
    throw new Error('Supabase client is not configured. Check your .env file.')
  }
  return supabase
}

export async function uploadAdminMedia(
  folder: 'gallery' | 'committee',
  file: File,
): Promise<string> {
  const client = requireSupabase()
  const compressed = await compressImageUnder1MB(file)
  const ext = compressed.name.split('.').pop() || 'webp'
  const fileName = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`

  const { error: uploadError } = await client.storage.from('media').upload(fileName, compressed, {
    cacheControl: '3600',
    upsert: false,
    contentType: compressed.type,
  })

  if (uploadError) throw uploadError

  const { data } = client.storage.from('media').getPublicUrl(fileName)
  return data.publicUrl
}
