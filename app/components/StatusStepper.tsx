import type { RequestStatus } from '@/lib/db'

export default function StatusStepper({ status }: { status: RequestStatus }) {
  if (status === 'ditolak') {
    return <span className="status-badge critical">Ditolak</span>
  }
  if (status === 'mobil_operasional') {
    return <span className="status-badge info">Mobil Operasional</span>
  }

  const labelMap: Record<string, string> = {
    diajukan: 'Menunggu Approval',
    disetujui_spv: 'Disetujui SPV',
    disetujui_atasan: 'Disetujui Dept. Head',
    disetujui_divisi: 'Disetujui Divisi',
    disetujui_direksi: 'Disetujui Direksi',
    didaftarkan: 'Aktif di GoCorp',
    selesai: 'Selesai',
  }

  const badgeClass: Record<string, string> = {
    diajukan: 'warning',
    disetujui_spv: 'info',
    disetujui_atasan: 'info',
    disetujui_divisi: 'good',
    disetujui_direksi: 'good',
    didaftarkan: 'brand',
    selesai: 'good',
  }

  return (
    <span className={`status-badge ${badgeClass[status] ?? 'neutral'}`}>
      {labelMap[status] ?? status}
    </span>
  )
}
