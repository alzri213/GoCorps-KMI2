'use client'

import { useActionState, useState } from 'react'
import { updateRequestAction, type ActionState } from '@/app/actions'
import MapsLink from '@/app/components/MapsLink'

const initialState: ActionState = {}

type TransactionType = 'gocar' | 'gofood'

export default function EditForm({
  requestId,
  transactionType,
  tanggalWaktu,
  tujuan,
  destinasi,
  nomorHp,
  jumlahTrip,
  kodeReferensi,
}: {
  requestId: number
  transactionType: string
  tanggalWaktu: string
  tujuan: string
  destinasi: string
  nomorHp: string
  jumlahTrip: number
  kodeReferensi: string
}) {
  const [state, formAction, pending] = useActionState(updateRequestAction, initialState)
  const [destinasiValue, setDestinasiValue] = useState(destinasi)
  const [txType, setTxType] = useState<TransactionType>((transactionType as TransactionType) || 'gocar')

  return (
    <form action={formAction}>
      <input type="hidden" name="requestId" value={requestId} />

      {/* Transaction Type Selector */}
      <div className="form-row">
        <label>Jenis Transaksi</label>
        <div className="tx-type-selector">
          <label
            className={`tx-type-option${txType === 'gocar' ? ' selected' : ''}`}
            htmlFor="editTxGocar"
          >
            <input
              type="radio"
              id="editTxGocar"
              name="transactionType"
              value="gocar"
              required
              checked={txType === 'gocar'}
              onChange={() => setTxType('gocar')}
            />
            <div className="tx-type-icon">🚗</div>
            <div className="tx-type-info">
              <strong>GoCar / GoRide</strong>
              <span>Transportasi dinas luar</span>
            </div>
          </label>
          <label
            className={`tx-type-option${txType === 'gofood' ? ' selected' : ''}`}
            htmlFor="editTxGofood"
          >
            <input
              type="radio"
              id="editTxGofood"
              name="transactionType"
              value="gofood"
              required
              checked={txType === 'gofood'}
              onChange={() => setTxType('gofood')}
            />
            <div className="tx-type-icon">🍔</div>
            <div className="tx-type-info">
              <strong>GoFood / Lainnya</strong>
              <span>Pemesanan makanan & lainnya</span>
            </div>
          </label>
        </div>
      </div>

      <div className="form-row">
        <label htmlFor="tanggalWaktu">Tanggal/Waktu Tugas</label>
        <input id="tanggalWaktu" name="tanggalWaktu" type="datetime-local" required defaultValue={tanggalWaktu} />
      </div>
      <div className="form-row">
        <label htmlFor="tujuan">Tujuan/Keperluan</label>
        <textarea id="tujuan" name="tujuan" required defaultValue={tujuan} />
      </div>
      <div className="form-row">
        <label htmlFor="destinasi">Destinasi</label>
        <input
          id="destinasi"
          name="destinasi"
          type="text"
          required
          value={destinasiValue}
          onChange={(e) => setDestinasiValue(e.target.value)}
        />
        {destinasiValue.trim() !== '' && (
          <p className="form-note">
            <MapsLink destinasi={destinasiValue} />
          </p>
        )}
      </div>
      <div className="form-row">
        <label htmlFor="nomorHp">Nomor HP (untuk didaftarkan ke GoCorp)</label>
        <input id="nomorHp" name="nomorHp" type="tel" required defaultValue={nomorHp} />
        <p className="form-note">Pastikan nomor ini aktif dan terdaftar di aplikasi Gojek Anda.</p>
      </div>

      {/* Rules 1: GoCar — show jumlah rute */}
      {txType === 'gocar' && (
        <div className="form-row">
          <label htmlFor="jumlahTrip">Jumlah Rute</label>
          <input id="jumlahTrip" name="jumlahTrip" type="number" min={1} max={30} required defaultValue={jumlahTrip} />
        </div>
      )}

      {/* Rules 2: GoFood — hide jumlah rute, default 1 */}
      {txType === 'gofood' && (
        <input type="hidden" name="jumlahTrip" value="1" />
      )}

      <div className="form-row">
        <label htmlFor="kodeReferensi">Kode / No Referensi</label>
        <input id="kodeReferensi" name="kodeReferensi" type="text" defaultValue={kodeReferensi} placeholder="Contoh: GC-2026-001 atau REF123456" />
      </div>

      {state.error && <p className="form-error">{state.error}</p>}
      <div className="btn-row">
        <button type="submit" className="btn btn-primary" disabled={pending}>
          {pending ? 'Menyimpan...' : 'Simpan Perubahan'}
        </button>
        <a href="/karyawan" className="btn">Batal</a>
      </div>
    </form>
  )
}
