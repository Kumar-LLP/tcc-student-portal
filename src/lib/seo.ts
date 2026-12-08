import { useEffect } from 'react'

interface PageSeoOptions {
  title: string
  description?: string
  noIndex?: boolean
}

const SITE_SUFFIX = 'TCC Academic Hub — IOE Campus Lamachaur'

function upsertMeta(attrName: 'name' | 'property', key: string, content: string) {
  let tag = document.querySelector<HTMLMetaElement>(`meta[${attrName}="${key}"]`)
  if (!tag) {
    tag = document.createElement('meta')
    tag.setAttribute(attrName, key)
    document.head.appendChild(tag)
  }
  tag.content = content
}

export function usePageSeo({ title, description, noIndex = false }: PageSeoOptions) {
  useEffect(() => {
    const fullTitle = title ? `${title} | ${SITE_SUFFIX}` : SITE_SUFFIX
    document.title = fullTitle

    upsertMeta('property', 'og:title', fullTitle)
    upsertMeta('property', 'og:type', 'website')
    upsertMeta('property', 'og:url', window.location.href)
    upsertMeta('property', 'og:image', `${window.location.origin}/logo.jpg`)
    upsertMeta('name', 'twitter:card', 'summary')
    upsertMeta('name', 'twitter:title', fullTitle)

    if (description) {
      upsertMeta('name', 'description', description)
      upsertMeta('property', 'og:description', description)
      upsertMeta('name', 'twitter:description', description)
    }

    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (!canonical) {
      canonical = document.createElement('link')
      canonical.rel = 'canonical'
      document.head.appendChild(canonical)
    }
    canonical.href = `${window.location.origin}${window.location.pathname}`

    let robots = document.querySelector<HTMLMetaElement>('meta[name="robots"]')
    if (noIndex) {
      if (!robots) {
        robots = document.createElement('meta')
        robots.name = 'robots'
        document.head.appendChild(robots)
      }
      robots.content = 'noindex, nofollow'
    } else if (robots) {
      robots.remove()
    }
  }, [title, description, noIndex])
}
