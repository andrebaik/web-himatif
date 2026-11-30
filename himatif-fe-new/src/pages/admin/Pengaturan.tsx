import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { CalendarBlank, Clock, Timer } from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import Countdown from '@/components/common/Countdown'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { getSettingsApi, updateSettingsApi, getStatusApi } from '@/api/settings.api'
import type { RegistrationStatus } from '@/types'

const toLocalInput = (value: string | null | undefined) => {
  if (!value) return ''
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return ''
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

const formatWib = (value: string | Date) =>
  new Date(value).toLocaleString('id-ID', {
    dateStyle: 'long',
    timeStyle: 'short',
    timeZone: 'Asia/Jakarta',
  })

const PRESETS = [
  { label: '1 jam lagi', hours: 1 },
  { label: 'Besok', hours: 24 },
  { label: '1 minggu lagi', hours: 24 * 7 },
]

export default function Pengaturan() {
  useDocumentTitle('Pengaturan')
  const [status, setStatus] = useState<RegistrationStatus | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const [serverOffsetMs, setServerOffsetMs] = useState(0)
  const [nowTick, setNowTick] = useState(() => Date.now())
  const [form, setForm] = useState({
    registration_open: '',
    registration_close: '',
    is_active: false,
  })

  useEffect(() => {
    Promise.all([loadSettings(), loadStatus()])
  }, [])

  useEffect(() => {
    const timer = setInterval(() => setNowTick(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])

  const loadSettings = () => {
    getSettingsApi()
      .then((res) => {
        if (res.data) {
          setForm({
            registration_open: toLocalInput(res.data.registration_open),
            registration_close: toLocalInput(res.data.registration_close),
            is_active: Boolean(res.data.is_active),
          })
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }

  const loadStatus = () => {
    getStatusApi()
      .then((res) => {
        if (res.data) {
          setStatus(res.data)
          if (res.data.server_time) {
            const server = new Date(res.data.server_time).getTime()
            if (!Number.isNaN(server)) setServerOffsetMs(server - Date.now())
          }
        }
      })
      .catch(() => {})
  }

  const serverNow = useMemo(() => new Date(nowTick + serverOffsetMs), [nowTick, serverOffsetMs])

  const formatMySQL = (val: string) => {
    if (!val) return undefined
    // Input "2026-07-23T16:00" -> "2026-07-23 16:00:00"
    return val.replace('T', ' ') + ':00'
  }

  const applyPreset = (hours: number) => {
    const target = new Date(nowTick + hours * 60 * 60 * 1000)
    target.setMinutes(0, 0, 0)
    setForm((prev) => ({ ...prev, registration_open: toLocalInput(target.toISOString()) }))
    setSaved(false)
  }

  const handleSave = async () => {
    setError('')
    setSaved(false)

    if (form.registration_open && form.registration_close) {
      if (new Date(form.registration_close) <= new Date(form.registration_open)) {
        setError('Tanggal tutup harus setelah tanggal buka.')
        return
      }
    }

    setSaving(true)
    try {
      await updateSettingsApi({
        registration_open: formatMySQL(form.registration_open),
        registration_close: formatMySQL(form.registration_close),
        is_active: form.is_active,
      })
      await Promise.all([loadSettings(), loadStatus()])
      setSaved(true)
      setTimeout(() => setSaved(false), 4000)
    } catch (err) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Gagal menyimpan pengaturan.'
      setError(message)
    } finally {
      setSaving(false)
    }
  }

  const openPreview = useMemo(() => {
    if (!form.registration_open) return null
    const target = new Date(form.registration_open)
    if (Number.isNaN(target.getTime())) return null
    return target.getTime() > serverNow.getTime() ? target : null
  }, [form.registration_open, serverNow])

  const statusConfig: Record<string, { label: string; color: string }> = {
    open: { label: 'Terbuka', color: 'bg-green-500/15 text-green-400 border-green-500/20' },
    closed: { label: 'Tertutup', color: 'bg-neutral-500/15 text-neutral-400 border-neutral-500/20' },
    not_started: { label: 'Belum Dimulai', color: 'bg-amber-500/15 text-amber-400 border-amber-500/20' },
    inactive: { label: 'Tidak Aktif', color: 'bg-red-500/15 text-red-400 border-red-500/20' },
    not_configured: { label: 'Belum Dikonfigurasi', color: 'bg-red-500/15 text-red-400 border-red-500/20' },
  }

  return (
    <div className="max-w-2xl space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.32, 0.72, 0, 1] }}
      >
        <h1 className="text-xl font-bold text-[#fafafa] mb-1">Pengaturan</h1>
        <p className="text-sm text-[#a3a3a3]">Atur pendaftaran anggota baru</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1, ease: [0.32, 0.72, 0, 1] }}
        className="bg-[#121212] border border-[#222222]/50 rounded-2xl p-6"
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-semibold text-[#fafafa]">Status Pendaftaran</h2>
            <p className="text-sm text-[#a3a3a3]">Status terkini pendaftaran anggota baru</p>
          </div>
          {!loading && status && (
            <Badge className={`border ${statusConfig[status.status]?.color || 'bg-neutral-500/15 text-neutral-400 border-neutral-500/20'}`}>
              {statusConfig[status.status]?.label || status.status}
            </Badge>
          )}
        </div>
        {loading ? (
          <div className="h-12 bg-[#1a1a1a] rounded-xl animate-pulse" />
        ) : status ? (
          <div className="space-y-2">
            <p className="text-sm text-[#a3a3a3]">{status.message}</p>
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
              {status.registration_open && (
                <div className="flex items-center gap-2 text-[#a3a3a3]">
                  <CalendarBlank size={14} />
                  <span>Buka: {formatWib(status.registration_open)} WIB</span>
                </div>
              )}
              {status.registration_close && (
                <div className="flex items-center gap-2 text-[#a3a3a3]">
                  <Clock size={14} />
                  <span>Tutup: {formatWib(status.registration_close)} WIB</span>
                </div>
              )}
            </div>
            <div className="flex items-center gap-2 text-xs text-[#a3a3a3]">
              <Timer size={12} />
              <span>Waktu server: {formatWib(serverNow.toISOString())} WIB</span>
            </div>
          </div>
        ) : (
          <p className="text-sm text-[#a3a3a3]">Gagal memuat status.</p>
        )}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2, ease: [0.32, 0.72, 0, 1] }}
        className="bg-[#121212] border border-[#222222]/50 rounded-2xl p-6"
      >
        <h2 className="text-base font-semibold text-[#fafafa] mb-1">Jadwalkan Pembukaan Pendaftaran</h2>
        <p className="text-sm text-[#a3a3a3] mb-5">
          Tentukan kapan pendaftaran otomatis dibuka. Hitung mundur akan tampil di halaman
          pendaftaran setelah pendaftaran diaktifkan.
        </p>

        {loading ? (
          <div className="space-y-4">
            <div className="h-10 bg-[#1a1a1a] rounded-xl animate-pulse" />
            <div className="h-10 bg-[#1a1a1a] rounded-xl animate-pulse" />
          </div>
        ) : (
          <div className="space-y-5">
            <div className="space-y-2">
              <Label className="text-sm text-[#a3a3a3]">Tanggal Buka Pendaftaran (WIB)</Label>
              <Input
                type="datetime-local"
                value={form.registration_open}
                onChange={(e) => {
                  setForm({ ...form, registration_open: e.target.value })
                  setSaved(false)
                }}
                className="bg-[#1a1a1a] border-[#222222]/50 rounded-xl"
              />
              <div className="flex flex-wrap gap-2 pt-1">
                {PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => applyPreset(preset.hours)}
                    className="rounded-full border border-[#2a2a2a] bg-[#1a1a1a] px-3 py-1 text-xs text-[#d4d4d4] transition-colors hover:border-[#f97316]/50 hover:text-[#f97316]"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-sm text-[#a3a3a3]">Tanggal Tutup Pendaftaran (WIB)</Label>
              <Input
                type="datetime-local"
                value={form.registration_close}
                onChange={(e) => {
                  setForm({ ...form, registration_close: e.target.value })
                  setSaved(false)
                }}
                className="bg-[#1a1a1a] border-[#222222]/50 rounded-xl"
              />
            </div>

            {openPreview ? (
              <div className="rounded-xl bg-[#1a1a1a] border border-[#222222]/50 p-4">
                <div className="flex items-center gap-2 text-xs text-[#a3a3a3] mb-3">
                  <Timer size={14} />
                  Hitung mundur menuju pembukaan (pratinjau)
                </div>
                <Countdown
                  targetDate={openPreview}
                  serverOffsetMs={serverOffsetMs}
                  onEnd={loadStatus}
                />
                <p className="mt-3 text-center text-xs text-[#a3a3a3]">
                  Dibuka otomatis pada {formatWib(openPreview.toISOString())} WIB
                </p>
              </div>
            ) : form.registration_open ? (
              <p className="text-xs text-[#a3a3a3]">
                Tanggal buka sudah lewat — hitung mundur hanya tampil saat jadwal buka masih di depan.
              </p>
            ) : (
              <p className="text-xs text-[#a3a3a3]">
                Pilih tanggal buka untuk melihat pratinjau hitung mundur.
              </p>
            )}

            <div className="flex items-center justify-between py-2">
              <div>
                <Label className="text-sm text-[#fafafa] font-medium">Aktifkan Pendaftaran</Label>
                <p className="text-xs text-[#a3a3a3]">
                  {form.registration_open && form.registration_close
                    ? 'Jadwal buka-tutup di atas yang menentukan status. Saklar ini hanya berlaku bila jadwal kosong.'
                    : form.is_active
                    ? 'Tanpa jadwal, pendaftaran dibuka manual.'
                    : 'Pendaftaran tidak akan terbuka sampai diaktifkan.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setForm({ ...form, is_active: !form.is_active })
                  setSaved(false)
                }}
                className={`relative w-12 h-6 rounded-full transition-colors flex items-center px-0.5 ${
                  form.is_active ? 'bg-[#f97316]' : 'bg-[#222222]'
                }`}
              >
                <div className={`w-5 h-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                  form.is_active ? 'translate-x-6' : 'translate-x-0'
                }`} />
              </button>
            </div>
            {error && <p className="text-sm text-red-400">{error}</p>}
            {saved && <p className="text-sm text-green-400">Pengaturan tersimpan.</p>}
            <Button onClick={handleSave} disabled={saving} className="w-full rounded-full h-11">
              {saving ? 'Menyimpan...' : 'Simpan Pengaturan'}
            </Button>
          </div>
        )}
      </motion.div>
    </div>
  )
}
