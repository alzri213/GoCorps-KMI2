'use client'

import { useActionState, useState } from 'react'
import { submitRequestAction, type ActionState } from '@/app/actions'
import MapsLink from '@/app/components/MapsLink'

const initialState: ActionState = {}

type TransactionType = 'gocar' | 'gofood'

export default function AjukanForm({ defaultNomorHp }: { defaultNomorHp?: string }) {
  const [state, formAction, pending] = useActionState(submitRequestAction, initialState)
  const [destinasi, setDestinasi] = useState('')
  const [txType, setTxType] = useState<TransactionType | ''>('')

  return (
    <form action={formAction}>
      {/* Transaction Type Selector */}
      <div className="form-row">
        <label>Jenis Transaksi</label>
        <div className="tx-type-selector">
          <label
            className={`tx-type-option${txType === 'gocar' ? ' selected' : ''}`}
            htmlFor="txGocar"
          >
            <input
              type="radio"
              id="txGocar"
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
            htmlFor="txGofood"
          >
            <input
              type="radio"
              id="txGofood"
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

      {txType !== '' && (
        <>
          <div className="form-row">
            <label htmlFor="tanggalWaktu">Tanggal/Waktu Tugas</label>
            <input id="tanggalWaktu" name="tanggalWaktu" type="datetime-local" required />
          </div>
          <div className="form-row">
            <label htmlFor="tujuan">Tujuan/Keperluan</label>
            <textarea id="tujuan" name="tujuan" required placeholder="Contoh: Meeting dengan klien terkait proposal proyek" />
          </div>
          <div className="form-row">
            <label htmlFor="destinasi">Destinasi</label>
            <input
              id="destinasi"
              name="destinasi"
              type="text"
              required
              placeholder="Contoh: Kantor klien, Jl. Sudirman No. 1"
              value={destinasi}
              onChange={(e) => setDestinasi(e.target.value)}
            />
            {destinasi.trim() !== '' && (
              <p className="form-note">
                <MapsLink destinasi={destinasi} />
              </p>
            )}
          </div>
          <div className="form-row">
            <label htmlFor="nomorHp">Nomor HP (untuk didaftarkan ke GoCorp)</label>
            <input id="nomorHp" name="nomorHp" type="tel" required placeholder="Contoh: 08123456789" defaultValue={defaultNomorHp} />
            <p className="form-note">Pastikan nomor ini aktif dan terdaftar di aplikasi Gojek Anda.</p>
          </div>

          {/* Rules 1: GoCar/GoRide — show jumlah rute */}
          {txType === 'gocar' && (
            <div className="form-row">
              <label htmlFor="jumlahTrip">Jumlah Rute</label>
              <input id="jumlahTrip" name="jumlahTrip" type="number" min={1} max={30} required defaultValue={1} />
              <p className="form-note">Berapa kali perjalanan GoCar/GoRide yang dibutuhkan — tiap rute nanti didaftarkan HRD dengan kode registrasi sendiri.</p>
            </div>
          )}

          {/* Rules 2: GoFood — jumlah rute di-hide, default 1 */}
          {txType === 'gofood' && (
            <input type="hidden" name="jumlahTrip" value="1" />
          )}

          <div className="form-row">
            <label htmlFor="kodeReferensi">Kode / No Referensi</label>
            <input id="kodeReferensi" name="kodeReferensi" type="text" placeholder="Contoh: GC-2026-001 atau REF123456" />
            <p className="form-note">Masukkan kode atau nomor referensi transaksi GoCorp Anda (opsional, bisa diisi nanti).</p>
          </div>

          {state.error && <p className="form-error">{state.error}</p>}
          <div className="btn-row">
            <button type="submit" className="btn btn-primary" disabled={pending}>
              {pending ? 'Mengirim...' : 'Kirim Pengajuan'}
            </button>
            <a href="/karyawan" className="btn">Batal</a>
          </div>
        </>
      )}
    </form>
  )
}
