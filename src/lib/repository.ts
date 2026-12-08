import {
  SAMPLE_COMMITTEE,
  SAMPLE_GALLERY,
  SAMPLE_MATERIALS,
  SAMPLE_NOTICES,
  SAMPLE_PROGRAMS,
  SAMPLE_SUBJECTS,
} from '../data/sampleData'
import type {
  CommitteeMember,
  GalleryItem,
  Material,
  Notice,
  Program,
  Subject,
} from '../types/academic'
import { isSupabaseConfigured, supabase } from './supabase'

export async function fetchPublishedPrograms(): Promise<Program[]> {
  if (!isSupabaseConfigured || !supabase) {
    return SAMPLE_PROGRAMS.filter((p) => p.is_published)
  }

  const { data, error } = await supabase
    .from('programs')
    .select('*')
    .eq('is_published', true)
    .order('level', { ascending: true })
    .order('name', { ascending: true })

  if (error) throw error
  return (data ?? []) as Program[]
}

interface RawSubjectRow {
  id: string
  slug: string
  code: string
  name: string
  program_id: string
  semester: number
  credits: number
  description: string
  chapters: string[]
  is_popular: boolean
  is_published: boolean
  programs: {
    slug: string
    name: string
    level: string
    faculty: string
  } | null
}

function mapSubjectRow(row: RawSubjectRow): Subject {
  return {
    id: row.id,
    slug: row.slug,
    code: row.code,
    name: row.name,
    program_id: row.program_id,
    program_slug: row.programs?.slug ?? '',
    program_name: row.programs?.name ?? '',
    level: row.programs?.level ?? 'Bachelor',
    faculty: row.programs?.faculty ?? 'Engineering',
    semester: row.semester,
    credits: row.credits,
    description: row.description,
    chapters: Array.isArray(row.chapters) ? row.chapters : [],
    is_popular: row.is_popular,
    is_published: row.is_published,
  }
}

export async function fetchPublishedSubjects(): Promise<Subject[]> {
  if (!isSupabaseConfigured || !supabase) {
    return SAMPLE_SUBJECTS.filter((s) => s.is_published)
  }

  const { data, error } = await supabase
    .from('subjects')
    .select('*, programs(slug, name, level, faculty)')
    .eq('is_published', true)
    .order('semester', { ascending: true })
    .order('code', { ascending: true })

  if (error) throw error
  return ((data ?? []) as unknown as RawSubjectRow[]).map(mapSubjectRow)
}

export async function fetchSubjectBySlug(slug: string): Promise<Subject | null> {
  if (!isSupabaseConfigured || !supabase) {
    return SAMPLE_SUBJECTS.find((s) => s.slug === slug && s.is_published) ?? null
  }

  const { data, error } = await supabase
    .from('subjects')
    .select('*, programs(slug, name, level, faculty)')
    .eq('slug', slug)
    .eq('is_published', true)
    .maybeSingle()

  if (error) throw error
  if (!data) return null
  return mapSubjectRow(data as unknown as RawSubjectRow)
}

interface RawMaterialRow {
  id: string
  subject_id: string
  category: Material['category']
  title: string
  chapter: string
  description: string
  url: string
  resource_type: Material['resource_type']
  uploaded_at: string
  author_or_source: string
  is_published: boolean
  subjects: {
    slug: string
    name: string
    code: string
  } | null
}

function mapMaterialRow(row: RawMaterialRow): Material {
  return {
    id: row.id,
    subject_id: row.subject_id,
    subject_slug: row.subjects?.slug ?? '',
    subject_name: row.subjects?.name ?? '',
    subject_code: row.subjects?.code ?? '',
    category: row.category,
    title: row.title,
    chapter: row.chapter,
    description: row.description,
    url: row.url,
    resource_type: row.resource_type,
    uploaded_at: row.uploaded_at,
    author_or_source: row.author_or_source,
    is_published: row.is_published,
  }
}

export async function fetchPublishedMaterials(subjectSlug?: string): Promise<Material[]> {
  if (!isSupabaseConfigured || !supabase) {
    return SAMPLE_MATERIALS.filter(
      (m) => m.is_published && (!subjectSlug || m.subject_slug === subjectSlug),
    )
  }

  const query = supabase
    .from('materials')
    .select('*, subjects!inner(slug, name, code)')
    .eq('is_published', true)
    .order('uploaded_at', { ascending: false })

  const { data, error } = subjectSlug ? await query.eq('subjects.slug', subjectSlug) : await query

  if (error) throw error
  return ((data ?? []) as unknown as RawMaterialRow[]).map(mapMaterialRow)
}

export async function fetchPublishedNotices(): Promise<Notice[]> {
  if (!isSupabaseConfigured || !supabase) {
    return [...SAMPLE_NOTICES]
      .filter((n) => n.is_published)
      .sort((a, b) => {
        if (a.is_pinned !== b.is_pinned) return a.is_pinned ? -1 : 1
        return b.published_date.localeCompare(a.published_date)
      })
  }

  const { data, error } = await supabase
    .from('notices')
    .select('*')
    .eq('is_published', true)
    .order('is_pinned', { ascending: false })
    .order('published_date', { ascending: false })

  if (error) throw error
  return (data ?? []) as Notice[]
}

export async function fetchNoticeBySlug(slug: string): Promise<Notice | null> {
  if (!isSupabaseConfigured || !supabase) {
    return SAMPLE_NOTICES.find((n) => n.slug === slug && n.is_published) ?? null
  }

  const { data, error } = await supabase
    .from('notices')
    .select('*')
    .eq('slug', slug)
    .eq('is_published', true)
    .maybeSingle()

  if (error) throw error
  return (data as Notice | null) ?? null
}

export async function fetchPublishedGallery(): Promise<GalleryItem[]> {
  if (!isSupabaseConfigured || !supabase) {
    return [...SAMPLE_GALLERY]
      .filter((g) => g.is_published)
      .sort((a, b) => b.taken_date.localeCompare(a.taken_date))
  }

  const { data, error } = await supabase
    .from('gallery')
    .select('*')
    .eq('is_published', true)
    .order('taken_date', { ascending: false })

  if (error) throw error
  return (data ?? []) as GalleryItem[]
}

export async function fetchPublishedCommittee(): Promise<CommitteeMember[]> {
  if (!isSupabaseConfigured || !supabase) {
    return [...SAMPLE_COMMITTEE]
      .filter((c) => c.is_published)
      .sort((a, b) => a.sort_order - b.sort_order)
  }

  const { data, error } = await supabase
    .from('committee_public')
    .select('*')
    .order('sort_order', { ascending: true })

  if (error) throw error
  return (data ?? []) as CommitteeMember[]
}
