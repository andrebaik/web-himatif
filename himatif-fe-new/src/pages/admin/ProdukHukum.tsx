import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowSquareOut, Eye, EyeSlash, FilePdf, MagnifyingGlass, PencilSimple, Plus, TrashSimple,
} from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Dialog } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import ConfirmDialog from '@/components/ConfirmDialog'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import {
  createProdukHukumApi,
  deleteProdukHukumApi,
  getAllProdukHukumApi,
  setProdukHukumPublishedApi,
  updateProdukHukumApi,
} from '@/api/produkHukum.api'
import type { ProdukHukum } from '@/types'
import { assetUrl } from '@/lib/utils'

const formatDate = (value?: string) => {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '-'
  return date.toLocaleDateString('id-ID', { year: 'numeric', month: 'short', day: 'numeric' })
}

export default function AdminProdukHukum() {
  useDocumentTitle('Kelola Produk Hukum')

  const [items, setItems] = useState<ProdukHukum[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<ProdukHukum | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<ProdukHukum | null>(null)
  const [judul, setJudul] = useState('')
  const [deskripsi, setDeskripsi] = useState('')
  const [publish, setPublish] = useState(false)
  const [pdfFile, setPdfFile] = useState<File | null>(null)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [busyId, setBusyId] = useState<number | null>(null)

  useEffect(() => {
    loadItems()
  }, [])

  const loadItems = () => {
    setLoading(true)
    getAllProdukHukumApi()
      .then((res) => { if (res.data) setItems(res.data) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }

  const openCreate = () => {
    setEditing(null)
    setJudul('')
    setDeskripsi('')
    setPublish(false)
    setPdfFile(null)
    setError('')
    setModalOpen(true)
  }

  const openEdit = (item: ProdukHukum) => {
    setEditing(item)
    setJudul(item.judul)
    setDeskripsi(item.deskripsi || '')
    setPublish(item.is_published)
    setPdfFile(null)
    setError('')
    setModalOpen(true)
  }

  const handleSave = async () => {
    if (!judul.trim()) {
      setError('Judul wajib diisi.')
      return
    }
    if (!editing && !pdfFile) {
      setError('File PDF wajib diunggah.')
      return
    }

    const fd = new FormData()
    fd.append('judul', judul.trim())
    fd.append('deskripsi', deskripsi)
    fd.append('is_published', publish ? '1' : '0')
    if (pdfFile) fd.append('file', pdfFile)

    setSaving(true)
    try {
      if (editing) {
        await updateProdukHukumApi(editing.id, fd)
      } else {
        await createProdukHukumApi(fd)
      }
      setModalOpen(false)
      loadItems()
    } catch {
      setError('Gagal menyimpan. Coba lagi.')
    } finally {
      setSaving(false)
    }
  }

  const handleTogglePublish = async (item: ProdukHukum) => {
    setBusyId(item.id)
    try {
      await setProdukHukumPublishedApi(item.id, !item.is_published)
      loadItems()
    } catch {
      setError('Gagal mengubah status publikasi.')
    } finally {
      setBusyId(null)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    try {
      await deleteProdukHukumApi(deleteTarget.id)
    } catch {
      setError('Gagal menghapus dokumen.')
    }
    setDeleteTarget(null)
    loadItems()
  }

  const filtered = items.filter((item) =>
    item.judul.toLowerCase().includes(search.toLowerCase())
  )

  const publishedCount = items.filter((item) => item.is_published).length

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div className="relative flex-1 max-w-sm">
          <MagnifyingGlass size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#a3a3a3]" />
          <Input
            placeholder="Cari dokumen..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 rounded-full bg-[#121212] border-[#222222]/50"
          />
        </div>
        <Button onClick={openCreate} className="rounded-full">
          <Plus size={16} className="mr-2" />Unggah Dokumen
        </Button>
      </div>

      <p className="text-xs text-[#a3a3a3] mb-4">
        {publishedCount} dari {items.length} dokumen sedang dipublikasikan. Dokumen yang disimpan
        (draft) tidak tampil di halaman Produk Hukum.
      </p>

      <div className="bg-[#121212] border border-[#222222]/50 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#222222]/50">
                <th className="text-left p-4 text-[#a3a3a3] font-medium">Dokumen</th>
                <th className="text-left p-4 text-[#a3a3a3] font-medium">Status</th>
                <th className="text-left p-4 text-[#a3a3a3] font-medium">Diperbarui</th>
                <th className="text-right p-4 text-[#a3a3a3] font-medium">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={4} className="p-8 text-center text-[#a3a3a3]">Memuat...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={4} className="p-8 text-center text-[#a3a3a3]">
                  Belum ada dokumen. Unggah AD/ART sebagai PDF untuk memulai.
                </td></tr>
              ) : (
                <AnimatePresence mode="popLayout">
                  {filtered.map((item, i) => (
                    <motion.tr
                      key={item.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: i * 0.03, ease: [0.32, 0.72, 0, 1] }}
                      className="border-b border-[#222222]/30 hover:bg-[#1a1a1a]/50 transition-colors"
                    >
                      <td className="p-4">
                        <div className="flex items-start gap-3">
                          <div className="w-9 h-9 rounded-lg bg-red-500/10 flex items-center justify-center shrink-0">
                            <FilePdf size={18} className="text-red-400" />
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium text-[#fafafa]">{item.judul}</p>
                            {item.deskripsi && (
                              <p className="text-xs text-[#a3a3a3] line-clamp-1 mt-0.5">{item.deskripsi}</p>
                            )}
                            <a
                              href={assetUrl(item.file) ?? '#'}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] text-primary/80 hover:text-primary mt-1"
                            >
                              <ArrowSquareOut size={12} /> Lihat PDF
                            </a>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex flex-col items-start gap-1.5">
                          {item.is_published ? (
                            <Badge className="border bg-green-500/15 text-green-400 border-green-500/20">
                              Dipublikasikan
                            </Badge>
                          ) : (
                            <Badge className="border bg-neutral-500/15 text-neutral-400 border-neutral-500/20">
                              Disimpan
                            </Badge>
                          )}
                          <button
                            type="button"
                            onClick={() => handleTogglePublish(item)}
                            disabled={busyId === item.id}
                            className="inline-flex items-center gap-1 text-[11px] text-[#a3a3a3] hover:text-[#fafafa] transition-colors disabled:opacity-50"
                          >
                            {item.is_published ? <EyeSlash size={12} /> : <Eye size={12} />}
                            {item.is_published ? 'Sembunyikan' : 'Publikasikan'}
                          </button>
                        </div>
                      </td>
                      <td className="p-4 text-[#a3a3a3]">{formatDate(item.updated_at || item.created_at)}</td>
                      <td className="p-4 text-right">
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="icon" onClick={() => openEdit(item)} className="rounded-full hover:bg-[#222222]">
                            <PencilSimple size={16} />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => setDeleteTarget(item)} className="rounded-full hover:bg-[#222222]">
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

      {error && !modalOpen && <p className="text-sm text-red-400 mt-4">{error}</p>}

      <Dialog isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Dokumen' : 'Unggah Dokumen'} variant="slide-right">
        <div className="space-y-5 p-1">
          <div className="space-y-2">
            <Label className="text-sm text-[#a3a3a3]">Judul</Label>
            <Input
              value={judul}
              onChange={(e) => setJudul(e.target.value)}
              placeholder="Anggaran Dasar & Anggaran Rumah Tangga"
              className="bg-[#1a1a1a] border-[#222222]/50 rounded-xl"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-sm text-[#a3a3a3]">Deskripsi</Label>
            <Textarea
              value={deskripsi}
              onChange={(e) => setDeskripsi(e.target.value)}
              placeholder="Ringkasan dokumen (opsional)"
              rows={3}
              className="bg-[#1a1a1a] border-[#222222]/50 rounded-xl resize-none"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-sm text-[#a3a3a3]">File PDF</Label>
            <Input
              type="file"
              accept="application/pdf,.pdf"
              onChange={(e) => {
                setPdfFile(e.target.files?.[0] ?? null)
                setError('')
              }}
              className="bg-[#1a1a1a] border-[#222222]/50 rounded-xl file:text-[#a3a3a3]"
            />
            <p className="text-[11px] text-[#a3a3a3]">
              {pdfFile
                ? `Dipilih: ${pdfFile.name}`
                : editing
                  ? 'Biarkan kosong jika tidak ingin mengganti file PDF.'
                  : 'Wajib berupa file PDF, maksimal 25 MB.'}
            </p>
          </div>
          <div className="flex items-start justify-between gap-4 rounded-xl border border-[#222222]/60 bg-[#1a1a1a] p-4">
            <div>
              <p className="text-sm font-medium text-[#fafafa]">Publikasikan</p>
              <p className="text-xs text-[#a3a3a3] mt-1">
                Jika aktif, dokumen langsung tampil di halaman Produk Hukum. Jika nonaktif,
                dokumen disimpan sebagai draft.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={publish}
              aria-label="Publikasikan dokumen"
              onClick={() => setPublish((v) => !v)}
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${publish ? 'bg-primary' : 'bg-[#2a2a2a]'}`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${publish ? 'translate-x-6' : 'translate-x-1'}`}
              />
            </button>
          </div>

          {error && <p className="text-sm text-red-400">{error}</p>}

          <div className="pt-2">
            <Button onClick={handleSave} disabled={saving} className="w-full rounded-full h-11">
              {saving ? 'Menyimpan...' : editing ? 'Simpan Perubahan' : 'Unggah'}
            </Button>
          </div>
        </div>
      </Dialog>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Hapus Dokumen"
        message={`Apakah Anda yakin ingin menghapus "${deleteTarget?.judul}"? File PDF juga akan ikut terhapus.`}
        variant="danger"
        confirmLabel="Hapus"
      />
    </div>
  )
}
