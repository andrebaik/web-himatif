import { useEffect, useState } from 'react'
import { FilePdf, Download, CalendarBlank, ArrowSquareOut } from '@phosphor-icons/react'
import { motion } from 'framer-motion'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { getPublishedProdukHukumApi } from '@/api/produkHukum.api'
import type { ProdukHukum } from '@/types'
import { assetUrl } from '@/lib/utils'

const formatDate = (value?: string) => {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })
}

export default function ProdukHukumPage() {
  useDocumentTitle('Produk Hukum')

  const [items, setItems] = useState<ProdukHukum[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getPublishedProdukHukumApi()
      .then((res) => { if (res.data) setItems(res.data) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  return (
    <>
      <section className="pt-28 pb-12 md:pt-36 md:pb-16">
        <div className="mx-auto max-w-7xl px-4">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground tracking-tight mb-4">
            Produk Hukum
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl leading-relaxed">
            Anggaran Dasar & Anggaran Rumah Tangga HIMATIF ITG, dibuka pada momen yang ditentukan
            pengurus.
          </p>
        </div>
      </section>

      <section className="pb-24">
        <div className="mx-auto max-w-7xl px-4">
          {loading ? (
            <div className="grid md:grid-cols-2 gap-6">
              {[0, 1].map((i) => (
                <div
                  key={i}
                  className="h-44 animate-pulse rounded-2xl border border-[#222222]/50 bg-[#121212]"
                />
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="text-center text-muted-foreground py-20">
              Belum ada dokumen yang dibuka saat ini.
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.32, 0.72, 0, 1] }}
              className="grid md:grid-cols-2 gap-6"
            >
              {items.map((item) => {
                const fileUrl = assetUrl(item.file) ?? '#'
                return (
                  <div
                    key={item.id}
                    className="bg-[#121212] border border-[#222222]/50 rounded-2xl p-6 flex flex-col gap-4 hover:border-primary/40 transition-colors duration-300"
                  >
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-xl bg-red-500/10 flex items-center justify-center shrink-0">
                        <FilePdf size={24} className="text-red-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-lg font-semibold text-foreground leading-snug">
                          {item.judul}
                        </h3>
                        {item.deskripsi && (
                          <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
                            {item.deskripsi}
                          </p>
                        )}
                        {formatDate(item.created_at) && (
                          <p className="text-xs text-muted-foreground/70 mt-2 flex items-center gap-1">
                            <CalendarBlank size={14} />
                            {formatDate(item.created_at)}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="mt-auto flex flex-col sm:flex-row gap-2">
                      <a
                        href={fileUrl}
                        download
                        className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-primary text-white text-sm font-medium h-10 px-5 hover:opacity-90 transition-opacity"
                      >
                        <Download size={16} />
                        Unduh PDF
                      </a>
                      <a
                        href={fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 rounded-full border border-[#222222] text-foreground text-sm font-medium h-10 px-5 hover:border-primary/50 transition-colors"
                      >
                        <ArrowSquareOut size={16} />
                        Buka
                      </a>
                    </div>
                  </div>
                )
              })}
            </motion.div>
          )}
        </div>
      </section>
    </>
  )
}
