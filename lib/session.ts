import { SignJWT, jwtVerify } from 'jose'
import type { Role } from './db'

/**
 * Edge-Runtime-safe session helpers (JWT sign/verify only, via `jose`).
 * Kept separate from lib/auth.ts, which pulls in bcryptjs (needs Node's
 * `crypto` module — not available in the Edge Runtime that middleware.ts
 * runs in). Do not import bcrypt or next/headers into this file.
 */

export const SESSION_COOKIE_NAME = 'gocorp_session'

if (process.env.NODE_ENV === 'production' && !process.env.SESSION_SECRET) {
  throw new Error('SESSION_SECRET env var must be set in production')
}
const secretKey = new TextEncoder().encode(
  process.env.SESSION_SECRET ?? 'dev-only-insecure-secret-change-me',
)

export interface SessionPayload {
  userId: number
  role: Role
  name: string
  userLevel: string | null
}

export async function createSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(secretKey)
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, secretKey)
    return payload as unknown as SessionPayload
  } catch {
    return null
  }
}

export function roleHomePath(role: Role): string {
  if (role === 'karyawan') return '/karyawan'
  if (role === 'atasan') return '/atasan'
  if (role === 'divisi') return '/divisi'
  return '/hrd'
}
