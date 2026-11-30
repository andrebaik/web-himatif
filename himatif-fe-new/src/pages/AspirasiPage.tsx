import { useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ChatCircleDots, CheckCircle, PaperPlaneRight, Quotes, User, WarningCircle,
} from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { createAspirasiApi, getPublishedAspirasiApi } from '@/api/aspirasi.api'
import type { AspirasiKategori, AspirasiPublic } from '@/types'

const KATEGORI: AspirasiKategori[] = ['Aspirasi', 'Saran', 'Kritik', 'Pertanyaan', 'Lainnya']
const FILTERS: Array<'Semua' | AspirasiKategori> = ['Semua', ...KATEGORI]
const PESAN_MIN = 20
const PESAN_MAX = 1000

const formatDate = (value?: string) => {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
}

const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? '')
    .join('') || '?'

export default function AspirasiPage() {
  useDocumentTitle('Aspirasi')

  const [items, setItems] = useState<AspirasiPublic[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'Semua' | AspirasiKategori>('Semua')

  const [nama, setNama] = useState('')
  const [kategori, setKategori] = useState<AspirasiKategori>('Aspirasi')
  const [pesan, setPesan] = useState('')
  const [kontak, setKontak] = useState('')
  const [anonim, setAnonim] = useState(false)
  const [website, setWebsite] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    loadPublished()
  }, [])

  const loadPublished = () => {
    return getPublishedAspirasiApi()
      .then((res) => { if (res.data) setItems(res.data) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }

  const filtered = useMemo(
    () => (filter === 'Semua' ? items : items.filter((item) => item.kategori === filter)),
    [items, filter]
  )

  const resetForm = () => {
    setNama('')
    setKategori('Aspirasi')
    setPesan('')
    setKontak('')
    setAnonim(false)
    setWebsite('')
    setError('')
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setError('')

    if (nama.trim().length < 2) {
      setError('Nama minimal 2 karakter.')
      return
    }
    if (pesan.trim().length < PESAN_MIN) {
      setError(`Tulis aspirasi minimal ${PESAN_MIN} karakter.`)
      return
    }

    setSubmitting(true)
    try {
      await createAspirasiApi({
        nama: nama.trim(),
        kategori,
        pesan: pesan.trim(),
        kontak: kontak.trim(),
        is_anonymous: anonim,
        website,
      })
      resetForm()
      setFilter('Semua')
      await loadPublished()
      setSuccess(true)
    } catch (err) {
      const message = axios.isAxiosError(err)
        ? (err.response?.data as { message?: string } | undefined)?.message
        : undefined
      setError(message || 'Gagal mengirim aspirasi. Coba lagi.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <section className="pt-28 pb-10 md:pt-36 md:pb-14">
        <div className="mx-auto max-w-7xl px-4">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground tracking-tight mb-4">
            Aspirasi
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl leading-relaxed">
            Sampaikan aspirasi, saran, atau kritik untuk HIMATIF ITG. Kiriman Anda langsung tampil
            di dinding aspirasi; pengurus berhak menyembunyikan kiriman yang tidak sesuai.
          </p>
        </div>
      </section>

      <section className="pb-24">
        <div className="mx-auto max-w-7xl px-4">
          <div className="grid lg:grid-cols-[minmax(0,420px)_1fr] gap-10 items-start">
            <div className="lg:sticky lg:top-24">
              {success ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.35, ease: [0.32, 0.72, 0, 1] }}
                  className="rounded-2xl border border-border/50 bg-[#121212] p-8 text-center"
                >
                  <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-green-500/10">
                    <CheckCircle size={30} className="text-green-400" />
                  </div>
                  <h2 className="text-xl font-semibold text-foreground">Aspirasi terkirim</h2>
                  <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                    Terima kasih. Aspirasi Anda sudah tayang di dinding aspirasi.
                  </p>
                  <Button className="mt-6 w-full rounded-full" onClick={() => setSuccess(false)}>
                    Kirim aspirasi lagi
                  </Button>
                </motion.div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  className="space-y-5 rounded-2xl border border-border/50 bg-[#121212] p-6"
                >
                  <div className="space-y-2">
                    <Label htmlFor="aspirasi-nama" className="text-sm text-muted-foreground">
                      Nama
                    </Label>
                    <Input
                      id="aspirasi-nama"
                      value={nama}
                      onChange={(e) => setNama(e.target.value)}
                      placeholder="Nama lengkap"
                      maxLength={60}
                      required
                      className="rounded-xl border-[#222222]/60 bg-[#1a1a1a]"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="aspirasi-kategori" className="text-sm text-muted-foreground">
                      Kategori
                    </Label>
                    <Select
                      id="aspirasi-kategori"
                      value={kategori}
                      onChange={(e) => setKategori(e.target.value as AspirasiKategori)}
                      className="rounded-xl border-[#222222]/60 bg-[#1a1a1a]"
                    >
                      {KATEGORI.map((option) => (
                        <option key={option} value={option}>{option}</option>
                      ))}
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="aspirasi-pesan" className="text-sm text-muted-foreground">
                        Aspirasi
                      </Label>
                      <span
                        className={`text-[11px] ${pesan.length > PESAN_MAX ? 'text-red-400' : 'text-muted-foreground/70'}`}
                      >
                        {pesan.length}/{PESAN_MAX}
                      </span>
                    </div>
                    <Textarea
                      id="aspirasi-pesan"
                      value={pesan}
                      onChange={(e) => setPesan(e.target.value)}
                      placeholder="Tulis aspirasi, saran, atau kritik Anda..."
                      rows={6}
                      maxLength={PESAN_MAX}
                      required
                      className="resize-none rounded-xl border-[#222222]/60 bg-[#1a1a1a]"
                    />
                    <p className="text-[11px] text-muted-foreground/70">
                      Minimal {PESAN_MIN} karakter. Kiriman langsung tampil di dinding publik.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="aspirasi-kontak" className="text-sm text-muted-foreground">
                      Kontak <span className="text-muted-foreground/60">(opsional)</span>
                    </Label>
                    <Input
                      id="aspirasi-kontak"
                      value={kontak}
                      onChange={(e) => setKontak(e.target.value)}
                      placeholder="Email atau Instagram"
                      maxLength={120}
                      className="rounded-xl border-[#222222]/60 bg-[#1a1a1a]"
                    />
                    <p className="text-[11px] text-muted-foreground/70">
                      Hanya dilihat pengurus, tidak ditampilkan di dinding aspirasi.
                    </p>
                  </div>

                  <div className="flex items-start justify-between gap-4 rounded-xl border border-[#222222]/60 bg-[#1a1a1a] p-4">
                    <div>
                      <p className="text-sm font-medium text-foreground">Tampilkan sebagai Anonim</p>
                      <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                        Nama Anda tetap dicatat pengurus, tetapi di dinding publik tampil
                        sebagai &quot;Anonim&quot;.
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={anonim}
                      aria-label="Tampilkan sebagai anonim"
                      onClick={() => setAnonim((value) => !value)}
                      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${anonim ? 'bg-primary' : 'bg-[#2a2a2a]'}`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${anonim ? 'translate-x-6' : 'translate-x-1'}`}
                      />
                    </button>
                  </div>

                  <input
                    type="text"
                    name="website"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                    className="absolute left-[-9999px] top-auto h-px w-px overflow-hidden"
                  />

                  {error && (
                    <p className="flex items-start gap-2 text-sm text-red-400">
                      <WarningCircle size={16} className="mt-0.5 shrink-0" />
                      {error}
                    </p>
                  )}

                  <Button type="submit" disabled={submitting} className="w-full rounded-full h-11">
                    <PaperPlaneRight size={16} className="mr-2" />
                    {submitting ? 'Mengirim...' : 'Kirim Aspirasi'}
                  </Button>
                </form>
              )}
            </div>

            <div>
              <div className="mb-5 flex flex-wrap items-center gap-2">
                <ChatCircleDots size={20} className="text-primary" />
                <h2 className="mr-2 text-lg font-semibold text-foreground">Dinding Aspirasi</h2>
                {FILTERS.map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setFilter(option)}
                    className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                      filter === option
                        ? 'border-primary/50 bg-primary/10 text-primary'
                        : 'border-border/50 bg-[#121212] text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>

              {loading ? (
                <div className="space-y-4">
                  {[0, 1, 2].map((index) => (
                    <div
                      key={index}
                      className="h-32 animate-pulse rounded-2xl border border-border/50 bg-[#121212]"
                    />
                  ))}
                </div>
              ) : filtered.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-border/60 py-16 text-center text-muted-foreground">
                  {filter === 'Semua'
                    ? 'Belum ada aspirasi yang dibuka.'
                    : `Belum ada aspirasi pada kategori ${filter}.`}
                </div>
              ) : (
                <div className="space-y-4">
                  <AnimatePresence initial={false}>
                    {filtered.map((item, index) => (
                      <motion.article
                        key={item.id}
                        layout
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.35, delay: Math.min(index, 6) * 0.04, ease: [0.32, 0.72, 0, 1] }}
                        className="rounded-2xl border border-border/50 bg-[#121212] p-5 transition-colors hover:border-primary/30"
                      >
                        <div className="flex items-start gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                            {item.is_anonymous ? <User size={18} /> : initials(item.nama)}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-medium text-foreground">{item.nama}</span>
                              <Badge className="border border-primary/20 bg-primary/10 text-primary">
                                {item.kategori}
                              </Badge>
                              {item.is_anonymous && (
                                <Badge className="border border-neutral-500/20 bg-neutral-500/10 text-neutral-400">
                                  Anonim
                                </Badge>
                              )}
                              <span className="text-xs text-muted-foreground/70">
                                {formatDate(item.created_at)}
                              </span>
                            </div>
                            <p className="mt-2 whitespace-pre-line break-words text-sm leading-relaxed text-muted-foreground">
                              {item.pesan}
                            </p>
                          </div>
                        </div>

                        {item.tanggapan && (
                          <div className="mt-4 rounded-xl border-l-2 border-primary/60 bg-[#1a1a1a] px-4 py-3">
                            <p className="flex items-center gap-1.5 text-xs font-semibold text-primary">
                              <Quotes size={14} />
                              Tanggapan HIMATIF
                            </p>
                            <p className="mt-1.5 whitespace-pre-line break-words text-sm leading-relaxed text-foreground/90">
                              {item.tanggapan}
                            </p>
                            {item.tanggapan_at && (
                              <p className="mt-2 text-[11px] text-muted-foreground/70">
                                {formatDate(item.tanggapan_at)}
                              </p>
                            )}
                          </div>
                        )}
                      </motion.article>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
