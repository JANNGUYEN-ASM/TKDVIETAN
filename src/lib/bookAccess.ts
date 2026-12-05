import { timingSafeEqual } from 'node:crypto'
import type { VerifiedIdentity } from '../../cursor/identity'

const SUB_PATTERN = /^[\w:.-]{1,120}$/
const CLUB_BOOK_ID = 'book:club:viet-an'

function normalizeKey(value: string): string {
  return value.trim()
}

function keysEqual(a: string, b: string): boolean {
  const left = Buffer.from(normalizeKey(a), 'utf8')
  const right = Buffer.from(normalizeKey(b), 'utf8')
  if (left.length === 0 || right.length === 0 || left.length !== right.length) return false
  return timingSafeEqual(left, right)
}

/** Club sync key from env. Empty when the host has not bound CLUB_SYNC_KEY yet. */
export function configuredClubSyncKey(): string {
  const fromEnv = normalizeKey(process.env.CLUB_SYNC_KEY || '')
  if (fromEnv) return fromEnv
  // Local/dev only: published host always has CURSOR_APP_ID and needs the secret.
  if (!process.env.DATABASE_URL?.trim() && !process.env.CURSOR_APP_ID?.trim()) {
    return 'vietan'
  }
  return ''
}

/**
 * Shared club book when the request carries a valid club sync key,
 * or when a signed-in Cursor person opens a private/team app.
 * Public visitors with no key get no book.
 */
export function bookFor(
  identity: VerifiedIdentity | null,
  clubKeyHeader: string | null,
): { rowId: string; via: 'club-key' | 'cursor' } | null {
  const expected = configuredClubSyncKey()
  if (expected && clubKeyHeader && keysEqual(clubKeyHeader, expected)) {
    return { rowId: CLUB_BOOK_ID, via: 'club-key' }
  }

  if (!identity || identity.kind !== 'person') return null
  if (identity.claims.app_visibility === 'public') return null
  if (!SUB_PATTERN.test(identity.sub)) return null
  if (identity.appVisibility === 'team' && identity.teamRole !== 'admin' && identity.teamRole !== 'member') {
    return null
  }
  // One club book for every signed-in staff member (not per-user silos).
  return { rowId: CLUB_BOOK_ID, via: 'cursor' }
}
