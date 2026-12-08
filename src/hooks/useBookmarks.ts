import { useCallback, useEffect, useState } from 'react'

export interface BookmarkItem {
  id: string
  title: string
  subjectName: string
  subjectSlug: string
  category: string
  url: string
  savedAt: string
}

const BOOKMARKS_KEY = 'tcc_bookmarks_v1'
const BOOKMARKS_EVENT = 'tcc:bookmarks-updated'

function readBookmarks(): BookmarkItem[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(BOOKMARKS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function useBookmarks() {
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>(readBookmarks)

  useEffect(() => {
    const sync = () => setBookmarks(readBookmarks())
    window.addEventListener('storage', sync)
    window.addEventListener(BOOKMARKS_EVENT, sync)
    return () => {
      window.removeEventListener('storage', sync)
      window.removeEventListener(BOOKMARKS_EVENT, sync)
    }
  }, [])

  const persist = useCallback((next: BookmarkItem[]) => {
    setBookmarks(next)
    try {
      localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(next))
      window.dispatchEvent(new CustomEvent(BOOKMARKS_EVENT))
    } catch {
      // Ignore storage quota issues
    }
  }, [])

  const isBookmarked = useCallback(
    (id: string) => bookmarks.some((item) => item.id === id),
    [bookmarks],
  )

  const toggleBookmark = useCallback(
    (item: Omit<BookmarkItem, 'savedAt'>) => {
      const current = readBookmarks()
      const exists = current.some((entry) => entry.id === item.id)
      const next = exists
        ? current.filter((entry) => entry.id !== item.id)
        : [{ ...item, savedAt: new Date().toISOString() }, ...current]
      persist(next)
      return !exists
    },
    [persist],
  )

  const removeBookmark = useCallback(
    (id: string) => {
      const current = readBookmarks()
      persist(current.filter((entry) => entry.id !== id))
    },
    [persist],
  )

  const clearBookmarks = useCallback(() => {
    persist([])
  }, [persist])

  return {
    bookmarks,
    count: bookmarks.length,
    isBookmarked,
    toggleBookmark,
    removeBookmark,
    clearBookmarks,
  }
}
