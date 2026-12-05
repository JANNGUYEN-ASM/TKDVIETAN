/** Client-side club sync key: one code for every device of CLB Việt An. */

export const CLUB_SYNC_KEY_STORAGE = 'viet-an-club-sync-key'

export function readClubSyncKey(): string {
  try {
    return (localStorage.getItem(CLUB_SYNC_KEY_STORAGE) || '').trim()
  } catch {
    return ''
  }
}

export function writeClubSyncKey(key: string): void {
  const next = key.trim()
  try {
    if (!next) localStorage.removeItem(CLUB_SYNC_KEY_STORAGE)
    else localStorage.setItem(CLUB_SYNC_KEY_STORAGE, next)
  } catch {
    /* private mode */
  }
}

export async function fetchClubState(init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers)
  const key = readClubSyncKey()
  if (key) headers.set('x-club-sync-key', key)
  return fetch('/api/state', { ...init, headers, cache: 'no-store' })
}
