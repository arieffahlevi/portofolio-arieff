export type WorkItem = {
  id: string
  slug: string
  title_id: string
  title_en: string
  description_id: string | null
  description_en: string | null
  cover_url: string | null
}

export type Profile = {
  name: string | null
  bio_id: string | null
  bio_en: string | null
  avatar_url: string | null
  social_links: unknown
}

export function pickLocale(locale: string, idText?: string | null, enText?: string | null) {
  const id = (idText || '').trim()
  const en = (enText || '').trim()
  return locale === 'en' ? (en || id) : (id || en)
}

export function readSocials(raw: unknown): Record<string, string> {
  let value: unknown = raw
  if (typeof value === 'string') {
    try {
      value = JSON.parse(value)
    } catch {
      return {}
    }
  }
  if (!value || typeof value !== 'object') return {}
  const out: Record<string, string> = {}
  if (Array.isArray(value)) {
    for (const item of value) {
      if (!item || typeof item !== 'object') continue
      const rec = item as Record<string, unknown>
      const key = String(rec.label ?? rec.type ?? rec.name ?? '').trim().toLowerCase()
      const url = String(rec.url ?? rec.href ?? rec.value ?? '').trim()
      if (key && url) out[key] = url
    }
    return out
  }
  for (const [key, url] of Object.entries(value as Record<string, unknown>)) {
    if (typeof url === 'string' && url.trim()) out[key.toLowerCase()] = url.trim()
  }
  return out
}

export function publicEmail(links: Record<string, string>) {
  const raw = (links.email || links.mail || links['e-mail'] || '').replace(/^mailto:/i, '').trim()
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw) ? raw : ''
}

export function publicLinks(links: Record<string, string>) {
  const skip = new Set(['email', 'mail', 'e-mail'])
  const labels: Record<string, string> = {
    instagram: 'Instagram',
    linkedin: 'LinkedIn',
    twitter: 'X',
    x: 'X',
    website: 'Web',
    web: 'Web',
    github: 'GitHub',
    behance: 'Behance',
    dribbble: 'Dribbble',
  }
  return Object.entries(links)
    .filter(([key, url]) => !skip.has(key) && /^https?:\/\//i.test(url))
    .map(([key, url]) => ({ label: labels[key] || key, url }))
}

export function useProfile() {
  const { public: { apiBase } } = useRuntimeConfig()
  return useFetch<{ data: Profile | null }>(`${apiBase}/profile`, {
    key: 'site-profile',
    default: () => ({ data: null }),
  })
}

export function useWorks() {
  const { public: { apiBase } } = useRuntimeConfig()
  return useFetch<{ data: WorkItem[] }>(`${apiBase}/portfolio`, {
    key: 'site-works',
    query: { limit: 12 },
    default: () => ({ data: [] as WorkItem[] }),
  })
}
