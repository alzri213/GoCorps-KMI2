import type { RequestStatus, Role } from './db'

export const statusLabels: Record<RequestStatus, string> = {
  diajukan: 'Menunggu Approval',
  disetujui_spv: 'Disetujui SPV',
  disetujui_atasan: 'Disetujui Dept. Head',
  disetujui_divisi: 'Disetujui Divisi',
  disetujui_direksi: 'Disetujui Direksi',
  didaftarkan: 'Aktif di GoCorp',
  mobil_operasional: 'Mobil Operasional',
  selesai: 'Selesai',
  ditolak: 'Ditolak',
}

export const statusBadgeClass: Record<RequestStatus, string> = {
  diajukan: 'warning',
  disetujui_spv: 'info',
  disetujui_atasan: 'info',
  disetujui_divisi: 'good',
  disetujui_direksi: 'good',
  didaftarkan: 'good',
  mobil_operasional: 'info',
  selesai: 'neutral',
  ditolak: 'critical',
}

export const roleLabels: Record<Role, string> = {
  karyawan: 'Karyawan',
  atasan: 'Dept. Head',
  divisi: 'Divisi',
  hrd: 'Admin HRD',
}

export const dateTimeFmt = new Intl.DateTimeFormat('id-ID', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

const monthNames = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
]

/** For genuine UTC timestamps from the DB (submitted_at/decided_at/registered_at/completed_at, from SQLite's datetime('now')). */
export function formatDateTime(sqliteUtc: string | null): string {
  if (!sqliteUtc) return '-'
  const iso = sqliteUtc.includes('T') ? sqliteUtc : sqliteUtc.replace(' ', 'T')
  const d = new Date(`${iso}Z`)
  if (Number.isNaN(d.getTime())) return sqliteUtc
  return dateTimeFmt.format(d)
}

/**
 * For the user-entered trip date/time (`tanggal_waktu`, from a <input type="datetime-local">
 * value like "2026-08-02T09:00"). This is a wall-clock value with no timezone attached —
 * format it literally instead of routing through Date/timezone conversion.
 */
export function formatTripDateTime(value: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(value)
  if (!match) return value
  const [, year, month, day, hour, minute] = match
  return `${day} ${monthNames[Number(month) - 1]} ${year}, ${hour}:${minute}`
}

const TRIP_AUTO_COMPLETE_MS = 7 * 24 * 60 * 60 * 1000

/** A trip's registration code is valid for 7 days from registered_at (a genuine UTC SQLite timestamp) before it auto-completes as a safety net. */
export function isTripStale(registeredAt: string | null): boolean {
  if (!registeredAt) return false
  const iso = registeredAt.includes('T') ? registeredAt : registeredAt.replace(' ', 'T')
  const d = new Date(`${iso}Z`)
  if (Number.isNaN(d.getTime())) return false
  return Date.now() - d.getTime() > TRIP_AUTO_COMPLETE_MS
}

/** registered_at + 7 days, formatted — shown to HRD/karyawan so they know when a trip auto-completes if "Selesai" isn't clicked manually. */
export function formatExpiryTime(registeredAt: string | null): string {
  if (!registeredAt) return '-'
  const iso = registeredAt.includes('T') ? registeredAt : registeredAt.replace(' ', 'T')
  const d = new Date(`${iso}Z`)
  if (Number.isNaN(d.getTime())) return '-'
  return dateTimeFmt.format(new Date(d.getTime() + TRIP_AUTO_COMPLETE_MS))
}
