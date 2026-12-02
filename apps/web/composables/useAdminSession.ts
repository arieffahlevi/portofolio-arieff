const STORAGE_KEY = 'portfolio.accessToken'

export function useAdminSession() {
  const token = useState<string>('admin-token', () => '')
  const ready = useState<boolean>('admin-token-ready', () => false)

  function setToken(value: string) {
    token.value = value
    if (import.meta.client) {
      if (value) sessionStorage.setItem(STORAGE_KEY, value)
      else sessionStorage.removeItem(STORAGE_KEY)
    }
  }

  function restore() {
    if (!import.meta.client || ready.value) return
    token.value = sessionStorage.getItem(STORAGE_KEY) || ''
    ready.value = true
  }

  return { token, ready, setToken, restore }
}
