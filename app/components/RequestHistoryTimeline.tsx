import type { RequestHistory, Trip } from '@/lib/db'
import { formatDateTime } from '@/lib/labels'

interface Stage {
  key: string
  label: string
  state: 'done' | 'rejected' | 'pending'
  timestamp: string | null
  actor?: string | null
  note?: string | null
  extra?: string | null
}

export default function RequestHistoryTimeline({ request, trips }: { request: RequestHistory; trips: Trip[] }) {
  const r = request
  const posLevel = r.position_level ?? 'staff'
  const supLevel = r.superior_level ?? 'divisi'

  const stages: Stage[] = [
    { key: 'diajukan', label: `Diajukan (${r.jumlah_trip} trip)`, state: 'done', timestamp: r.submitted_at },
  ]

  if (r.catatan_spv || r.decided_by_spv_name || posLevel === 'staff') {
    stages.push({
      key: 'spv',
      label: 'Supervisor (SPV)',
      state: r.catatan_spv || r.decided_by_spv_name ? 'done' : r.status === 'ditolak' && !r.decided_by_name ? 'rejected' : 'pending',
      timestamp: null,
      actor: r.decided_by_spv_name,
      note: r.catatan_spv,
    })
  }

  if (posLevel === 'staff' || posLevel === 'spv') {
    stages.push({
      key: 'atasan',
      label: 'Dept. Head (Manager)',
      state: r.decided_by_name ? (r.status === 'ditolak' && !r.decided_by_divisi_name ? 'rejected' : 'done') : 'pending',
      timestamp: r.decided_at,
      actor: r.decided_by_name,
      note: r.catatan_atasan,
    })
  }

  if (posLevel === 'manager' && supLevel === 'direksi') {
    stages.push({
      key: 'direksi',
      label: 'Direksi (1x Approval)',
      state: r.decided_by_direksi_name || r.status === 'disetujui_direksi' || r.status === 'disetujui_divisi' || r.status === 'didaftarkan' || r.status === 'mobil_operasional' || r.status === 'selesai' ? 'done' : r.status === 'ditolak' ? 'rejected' : 'pending',
      timestamp: null,
      actor: r.decided_by_direksi_name,
      note: r.catatan_direksi,
    })
  } else {
    stages.push({
      key: 'divisi',
      label: posLevel === 'manager' ? 'Divisi (1x Approval)' : 'Divisi',
      state: r.decided_by_divisi_name || r.status === 'disetujui_divisi' || r.status === 'didaftarkan' || r.status === 'mobil_operasional' || r.status === 'selesai' ? (r.status === 'ditolak' && r.decided_by_divisi_name ? 'rejected' : 'done') : r.status === 'ditolak' ? 'rejected' : 'pending',
      timestamp: r.decided_divisi_at,
      actor: r.decided_by_divisi_name,
      note: r.catatan_divisi,
    })
  }

  if (r.status === 'mobil_operasional') {
    stages.push({
      key: 'mobil',
      label: 'Mobil Operasional',
      state: 'done',
      timestamp: r.mobil_assigned_at,
      actor: r.mobil_assigned_by_name,
      extra: `Mobil ${r.mobil_nomor} · Supir ${r.mobil_supir} · ${r.mobil_km ?? '-'} km`,
    })
  } else if (r.status !== 'ditolak') {
    for (const trip of trips) {
      stages.push({
        key: `trip-${trip.trip_number}`,
        label: `Trip ${trip.trip_number} dari ${r.jumlah_trip}`,
        state: trip.registered_at ? (trip.completed_at ? 'done' : 'pending') : 'pending',
        timestamp: trip.registered_at,
        extra: trip.kode_registrasi
          ? `Kode registrasi: ${trip.kode_registrasi}${
              trip.completed_at ? ` · selesai ${formatDateTime(trip.completed_at)} (${trip.completed_by === 'auto' ? 'otomatis' : 'karyawan'})` : ''
            }`
          : null,
      })
    }
    stages.push({
      key: 'selesai',
      label: 'Selesai',
      state: r.status === 'selesai' ? 'done' : 'pending',
      timestamp: r.completed_at,
    })
  }

  return (
    <div className="history-timeline">
      {stages.map((s) => (
        <div key={s.key} className={`timeline-item ${s.state}`}>
          <span className="timeline-dot" />
          <div className="timeline-content">
            <div className="timeline-label">
              {s.label}
              {s.state === 'rejected' && <span className="status-badge critical" style={{ marginLeft: 8 }}>Ditolak</span>}
              {s.state === 'pending' && <span className="muted-text" style={{ marginLeft: 8, fontWeight: 400 }}>Menunggu</span>}
            </div>
            {s.timestamp && <div className="muted-text">{formatDateTime(s.timestamp)}</div>}
            {s.actor && <div className="primary-text" style={{ marginTop: 2 }}>{s.actor}</div>}
            {s.note && <div className="muted-text" style={{ marginTop: 2 }}>&ldquo;{s.note}&rdquo;</div>}
            {s.extra && <div className="muted-text" style={{ marginTop: 2 }}>{s.extra}</div>}
          </div>
        </div>
      ))}
    </div>
  )
}
