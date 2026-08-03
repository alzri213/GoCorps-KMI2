import { NextResponse, type NextRequest } from 'next/server'
import { verifySessionToken, SESSION_COOKIE_NAME, roleHomePath } from './lib/session'

const rolePrefixes: Record<string, string[]> = {
  '/karyawan': ['karyawan', 'atasan', 'divisi'],
  '/atasan': ['atasan'],
  '/divisi': ['divisi'],
  '/hrd': ['hrd'],
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value
  const session = token ? await verifySessionToken(token) : null

  if (pathname === '/login') {
    if (session) {
      return NextResponse.redirect(new URL(roleHomePath(session.role), request.url))
    }
    return NextResponse.next()
  }

  if (pathname === '/') {
    return NextResponse.redirect(
      new URL(session ? roleHomePath(session.role) : '/login', request.url),
    )
  }

  const matchedPrefix = Object.keys(rolePrefixes).find(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  )
  if (matchedPrefix) {
    const allowedRoles = rolePrefixes[matchedPrefix]
    if (!session) {
      return NextResponse.redirect(new URL('/login', request.url))
    }
    if (!allowedRoles.includes(session.role)) {
      return NextResponse.redirect(new URL(roleHomePath(session.role), request.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
