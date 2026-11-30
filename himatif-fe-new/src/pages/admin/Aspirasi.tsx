import { useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ChatCircleDots, CheckCircle, EnvelopeSimple, Eye, EyeSlash, MagnifyingGlass,
  PaperPlaneRight, TrashSimple, User, WarningCircle,
} from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Dialog } from '@/components/ui/dialog'
import ConfirmDialog from '@/components/ConfirmDialog'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import {
  deleteAspirasiApi, getAllAspirasiApi, replyAspirasiApi, setAspirasiStatusApi,
} from '@/api/aspirasi.api'
import type { Aspirasi, AspirasiKategori, AspirasiStatus } from '@/types'

const KATEGORI: AspirasiKategori[] = ['Aspirasi', 'Saran', 'Kritik', 'Pertanyaan', 'Lainnya']

const STATUS_META: Record<AspirasiStatus, { label: string; className: string }> = {
  pending: { label: 'Menunggu', className: 'border bg-amber-500/15 text-amber-400 border-amber-500/20' },
  published: { label: 'Terbit', className: 'border bg-green-500/15 text-green-400 border-green-500/20' },
  hidden: { label: 'Disembunyikan', className: 'border bg-neutral-500/15 text-neutral-400 border-neutral-500/20' },
}

const FILTERS: Array<{ key: 'all' | 'published' | 'hidden'; label: string }> = [
  { key: 'all', label: 'Semua' },
  { key: 'published', label: 'Terbit' },
  { key: 'hidden', label: 'Disembunyikan' },
]

const formatDate = (value?: string) => {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '-'
  return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
}

const extractError = (err: unknown, fallback: string) => {
  if (axios.isAxiosError(err)) {
    return (err.response?.data as { message?: string } | undefined)?.message || fallback
  }
  return fallback
}

export default function AdminAspirasi() {
  useDocumentTitle('Aspirasi')

  const [items, setItems] = useState<Aspirasi[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | AspirasiStatus>('all')
  const [kategoriFilter, setKategoriFilter] = useState<'all' | AspirasiKategori>('all')

  const [detail, setDetail] = useState<Aspirasi | null>(null)
  const [reply, setReply] = useState('')
  const [savingReply, setSavingReply] = useState(false)
  const [busyId, setBusyId] = useState<number | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Aspirasi | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    loadItems()
  }, [])

  const loadItems = () => {
    setLoading(true)
    getAllAspirasiApi()
      .then((res) => { if (res.data) setItems(res.data) })
      .catch(() => setError('Gagal memuat aspirasi.'))
      .finally(() => setLoading(false))
  }

  const counts = useMemo(() => ({
    all: items.length,
    published: items.filter((item) => item.status === 'published').length,
    hidden: items.filter((item) => item.status === 'hidden').length,
  }), [items])

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    return items.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false
      if (kategoriFilter !== 'all' && item.kategori !== kategoriFilter) return false
      if (!term) return true
      return item.nama.toLowerCase().includes(term) || item.pesan.toLowerCase().includes(term)
    })
  }, [items, statusFilter, kategoriFilter, search])

  const openDetail = (item: Aspirasi) => {
    setDetail(item)
    setReply(item.tanggapan || '')
    setError('')
  }

  const handleStatus = async (item: Aspirasi, status: AspirasiStatus) => {
    setBusyId(item.id)
    setError('')
    try {
      const res = await setAspirasiStatusApi(item.id, status)
      if (res.data) {
        setDetail((prev) => (prev && prev.id === item.id ? res.data! : prev))
      }
      loadItems()
    } catch (err) {
      setError(extractError(err, 'Gagal mengubah status aspirasi.'))
    } finally {
      setBusyId(null)
    }
  }

  const handleSaveReply = async () => {
    if (!detail) return
    setSavingReply(true)
    setError('')
    try {
      const res = await replyAspirasiApi(detail.id, reply)
      if (res.data) setDetail(res.data)
      loadItems()
    } catch (err) {
      setError(extractError(err, 'Gagal menyimpan tanggapan.'))
    } finally {
      setSavingReply(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    try {
      await deleteAspirasiApi(deleteTarget.id)
      if (detail?.id === deleteTarget.id) setDetail(null)
    } catch (err) {
      setError(extractError(err, 'Gagal menghapus aspirasi.'))
    }
    setDeleteTarget(null)
    loadItems()
  }

  return (
    <div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {FILTERS.map((filter) => (
          <button
            key={filter.key}
            type="button"
            onClick={() => setStatusFilter(filter.key)}
            className={`rounded-xl border p-4 text-left transition-colors ${
              statusFilter === filter.key
                ? 'border-primary/50 bg-primary/10'
                : 'border-[#222222]/50 bg-[#121212] hover:border-[#333333]'
            }`}
          >
            <p className="text-xs text-[#a3a3a3]">{filter.label}</p>
            <p className="mt-1 text-2xl font-semibold text-[#fafafa]">{counts[filter.key]}</p>
          </button>
        ))}
      </div>

      <div className="flex flex-col lg:flex-row lg:items-center gap-3 mb-6">
        <div className="relative flex-1 max-w-sm">
          <MagnifyingGlass size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#a3a3a3]" />
          <Input
            placeholder="Cari nama atau isi aspirasi..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 rounded-full bg-[#121212] border-[#222222]/50"
          />
        </div>
        <Select
          value={kategoriFilter}
          onChange={(e) => setKategoriFilter(e.target.value as 'all' | AspirasiKategori)}
          className="w-full lg:w-48 rounded-full bg-[#121212] border-[#222222]/50"
        >
          <option value="all">Semua kategori</option>
          {KATEGORI.map((option) => (
            <option key={option} value={option}>{option}</option>
          ))}
        </Select>
      </div>

      {error && !detail && (
        <p className="mb-4 flex items-center gap-2 text-sm text-red-400">
          <WarningCircle size={16} /> {error}
        </p>
      )}

      <div className="bg-[#121212] border border-[#222222]/50 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#222222]/50">
                <th className="text-left p-4 text-[#a3a3a3] font-medium">Pengirim</th>
                <th className="text-left p-4 text-[#a3a3a3] font-medium">Kategori</th>
                <th className="text-left p-4 text-[#a3a3a3] font-medium">Aspirasi</th>
                <th className="text-left p-4 text-[#a3a3a3] font-medium">Status</th>
                <th className="text-left p-4 text-[#a3a3a3] font-medium">Tanggal</th>
                <th className="text-right p-4 text-[#a3a3a3] font-medium">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="p-8 text-center text-[#a3a3a3]">Memuat...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={6} className="p-8 text-center text-[#a3a3a3]">
                  Belum ada aspirasi yang cocok.
                </td></tr>
              ) : (
                <AnimatePresence mode="popLayout">
                  {filtered.map((item, index) => (
                    <motion.tr
                      key={item.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: Math.min(index, 8) * 0.03, ease: [0.32, 0.72, 0, 1] }}
                      className="border-b border-[#222222]/30 hover:bg-[#1a1a1a]/50 transition-colors align-top"
                    >
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-[#fafafa]">{item.nama}</span>
                          {item.is_anonymous && (
                            <Badge className="border bg-neutral-500/10 text-neutral-400 border-neutral-500/20">
                              Anonim
                            </Badge>
                          )}
                        </div>
                        {item.kontak && (
                          <p className="mt-1 flex items-center gap-1 text-[11px] text-[#a3a3a3]">
                            <EnvelopeSimple size={12} /> {item.kontak}
                          </p>
                        )}
                      </td>
                      <td className="p-4">
                        <Badge className="border bg-primary/10 text-primary border-primary/20">
                          {item.kategori}
                        </Badge>
                      </td>
                      <td className="p-4 max-w-xs">
                        <p className="text-[#d4d4d4] line-clamp-2">{item.pesan}</p>
                        {item.tanggapan && (
                          <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-green-400/80">
                            <PaperPlaneRight size={11} /> Sudah ditanggapi
                          </p>
                        )}
                      </td>
                      <td className="p-4">
                        <Badge className={STATUS_META[item.status].className}>
                          {STATUS_META[item.status].label}
                        </Badge>
                      </td>
                      <td className="p-4 text-[#a3a3a3] text-xs whitespace-nowrap">
                        {formatDate(item.created_at)}
                      </td>
                      <td className="p-4">
                        <div className="flex justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openDetail(item)}
                            className="rounded-full hover:bg-[#222222]"
                            title="Lihat & balas"
                          >
                            <Eye size={16} />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            disabled={busyId === item.id}
                            onClick={() => handleStatus(item, item.status === 'published' ? 'hidden' : 'published')}
                            className="rounded-full hover:bg-[#222222]"
                            title={item.status === 'published' ? 'Sembunyikan' : 'Publikasikan'}
                          >
                            {item.status === 'published' ? <EyeSlash size={16} /> : <CheckCircle size={16} />}
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setDeleteTarget(item)}
                            className="rounded-full hover:bg-[#222222]"
                            title="Hapus"
                          >
                            <TrashSimple size={16} />
                          </Button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Dialog
        isOpen={!!detail}
        onClose={() => setDetail(null)}
        title="Detail Aspirasi"
        variant="slide-right"
      >
        {detail && (
          <div className="space-y-5 p-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge className="border bg-primary/10 text-primary border-primary/20">
                {detail.kategori}
              </Badge>
              <Badge className={STATUS_META[detail.status].className}>
                {STATUS_META[detail.status].label}
              </Badge>
              {detail.is_anonymous && (
                <Badge className="border bg-neutral-500/10 text-neutral-400 border-neutral-500/20">
                  Anonim
                </Badge>
              )}
            </div>

            <div>
              <div className="flex items-center gap-2">
                {detail.is_anonymous ? <User size={16} className="text-[#a3a3a3]" /> : null}
                <p className="font-medium text-[#fafafa]">{detail.nama}</p>
                <span className="text-xs text-[#a3a3a3]">{formatDate(detail.created_at)}</span>
              </div>
              {detail.kontak ? (
                <p className="mt-1 flex items-center gap-1 text-xs text-[#a3a3a3]">
                  <EnvelopeSimple size={13} /> {detail.kontak}
                </p>
              ) : (
                <p className="mt-1 text-xs text-[#a3a3a3]">Tidak mencantumkan kontak.</p>
              )}
            </div>

            <div className="rounded-xl border border-[#222222]/60 bg-[#1a1a1a] p-4">
              <p className="whitespace-pre-line break-words text-sm leading-relaxed text-[#e5e5e5]">
                {detail.pesan}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                variant={detail.status === 'published' ? 'outline' : 'default'}
                size="sm"
                disabled={detail.status === 'published' || busyId === detail.id}
                onClick={() => handleStatus(detail, 'published')}
                className="rounded-full"
              >
                <CheckCircle size={15} className="mr-1.5" /> Terbitkan
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={detail.status === 'hidden' || busyId === detail.id}
                onClick={() => handleStatus(detail, 'hidden')}
                className="rounded-full"
              >
                <EyeSlash size={15} className="mr-1.5" /> Sembunyikan
              </Button>
              {detail.status === 'pending' && (
                <span className="inline-flex items-center gap-1 text-xs text-amber-400/90">
                  <WarningCircle size={13} /> Menunggu moderasi
                </span>
              )}
            </div>

            <div className="space-y-2 border-t border-[#222222]/60 pt-4">
              <Label className="text-sm text-[#a3a3a3]">Tanggapan HIMATIF</Label>
              <Textarea
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                placeholder="Tulis tanggapan resmi yang akan tampil di halaman publik..."
                rows={4}
                maxLength={1000}
                className="bg-[#1a1a1a] border-[#222222]/50 rounded-xl resize-none"
              />
              <p className="text-[11px] text-[#a3a3a3]">
                Menyimpan tanggapan otomatis menerbitkan aspirasi. Kosongkan lalu simpan untuk
                menghapus tanggapan.
              </p>
              {error && (
                <p className="flex items-center gap-1.5 text-sm text-red-400">
                  <WarningCircle size={14} /> {error}
                </p>
              )}
              <Button
                onClick={handleSaveReply}
                disabled={savingReply}
                className="w-full rounded-full h-10"
              >
                <PaperPlaneRight size={15} className="mr-2" />
                {savingReply ? 'Menyimpan...' : 'Simpan Tanggapan'}
              </Button>
            </div>
          </div>
        )}
      </Dialog>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Hapus Aspirasi"
        message={`Apakah Anda yakin ingin menghapus aspirasi dari "${deleteTarget?.nama}"? Tindakan ini tidak bisa dibatalkan.`}
        variant="danger"
        confirmLabel="Hapus"
      />

      {!loading && items.length === 0 && (
        <div className="mt-10 flex flex-col items-center text-center text-[#a3a3a3]">
          <ChatCircleDots size={40} className="mb-2 text-primary/60" />
          <p className="text-sm">Belum ada aspirasi masuk. Bagikan halaman Aspirasi ke mahasiswa.</p>
        </div>
      )}
    </div>
  )
}
