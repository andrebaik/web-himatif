import { useEffect, useState } from 'react'
import { InstagramLogo, LinkedinLogo, GithubLogo } from '@phosphor-icons/react'
import { motion } from 'framer-motion'
import { Dialog } from '@/components/ui/dialog'
import PengurusCard from '@/components/common/PengurusCard'
import { getAllPengurusApi } from '@/api/pengurus.api'
import type { Pengurus } from '@/types'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { assetUrl } from '@/lib/utils'

function SectionHeader({ title, accent = 'primary' }: { title: string; accent?: 'primary' | 'orange' }) {
  return (
    <div className="flex items-center gap-3 mb-8">
      <div className={`w-1 h-6 rounded-full ${accent === 'orange' ? 'bg-orange-500' : 'bg-primary'}`} />
      <h2 className="text-xl font-bold text-foreground tracking-tight">{title}</h2>
    </div>
  )
}

const containerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.04 },
  },
}

export default function PengurusPage() {
  useDocumentTitle('Struktur Pengurus')
  const [pengurus, setPengurus] = useState<Pengurus[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedMember, setSelectedMember] = useState<Pengurus | null>(null)

  useEffect(() => {
    getAllPengurusApi()
      .then((res) => {
        if (res.data) setPengurus(res.data)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const specialRoles = ['ketua bendahara', 'ketua sekretaris', 'bendahara umum', 'sekretaris umum', 'sekertaris umum', 'staff bendahara', 'staff sekretaris', 'staff sekertaris']

  const ketuaHimpunan = pengurus.filter(p => p.jabatan.toLowerCase().includes('ketua himpunan'))

  const pimpinan = pengurus
    .filter(p => {
      const j = p.jabatan.toLowerCase()
      return (j.includes('ketua') || j.includes('bendahara umum') || j.includes('sekretaris umum') || j.includes('sekertaris umum')) && !j.includes('ketua himpunan') && !specialRoles.some(r => j.includes(r))
    })
    .sort((a, b) => {
      const rank: Record<string, number> = {
        'ketua': 1, 'wakil ketua': 2,
      }
      const ar = Object.entries(rank).find(([k]) => a.jabatan.toLowerCase().includes(k))
      const br = Object.entries(rank).find(([k]) => b.jabatan.toLowerCase().includes(k))
      return (ar?.[1] ?? 99) - (br?.[1] ?? 99)
    })

  const bendaharaSekretaris = pengurus
    .filter(p => (specialRoles.some(r => p.jabatan.toLowerCase().includes(r)) || p.divisi_id === 1) && !p.jabatan.toLowerCase().includes('ketua himpunan'))
    .sort((a, b) => {
      const rank: Record<string, number> = {
        'ketua bendahara': 1, 'ketua sekretaris': 2,
        'bendahara umum': 3, 'sekretaris umum': 4, 'sekertaris umum': 4,
        'staff bendahara': 5, 'staff sekretaris': 6, 'staff sekertaris': 6,
      }
      const ar = Object.entries(rank).find(([k]) => a.jabatan.toLowerCase().includes(k))
      const br = Object.entries(rank).find(([k]) => b.jabatan.toLowerCase().includes(k))
      return (ar?.[1] ?? 99) - (br?.[1] ?? 99)
    })

  const groupedPengurus: Record<string, Pengurus[]> = {}
  pengurus.forEach(p => {
    if (!p.nama_divisi) return
    const divisi = p.nama_divisi
    if (!groupedPengurus[divisi]) groupedPengurus[divisi] = []
    groupedPengurus[divisi].push(p)
  })

  Object.values(groupedPengurus).forEach(members => {
    members.sort((a, b) => {
      const getRank = (p: Pengurus) => {
        const j = p.jabatan.toLowerCase()
        if (j.includes('ketua divisi')) return 1
        if (j.includes('ketua sub')) return 2
        return 3
      }
      return getRank(a) - getRank(b)
    })
  })

  const divisiOrder = [
    'Divisi Teknologi Informasi',
    'Divisi Pendidikan & Latihan',
    'Divisi Kesekretariatan',
    'Divisi Jasmani & Rohani',
    'Divisi Humas',
    'Divisi Dana & Usaha',
  ]

  const sortedDivisi = Object.entries(groupedPengurus).sort(([a], [b]) => {
    const ai = divisiOrder.indexOf(a)
    const bi = divisiOrder.indexOf(b)
    if (ai === -1 && bi === -1) return a.localeCompare(b)
    if (ai === -1) return 1
    if (bi === -1) return -1
    return ai - bi
  })

  return (
    <>
      <section className="relative overflow-hidden pt-36 pb-24 md:pt-48 md:pb-28">
        <img
          src="/images/pengurus-hero.webp"
          srcSet="/images/pengurus-hero-800.webp 800w, /images/pengurus-hero-1280.webp 1280w, /images/pengurus-hero.webp 1831w"
          sizes="100vw"
          alt=""
          aria-hidden="true"
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-background/85 via-background/65 to-background/40"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-background"
        />
        <div className="relative mx-auto max-w-7xl px-4">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.32, 0.72, 0, 1] }}
            className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground tracking-tight"
          >
            Struktur Pengurus
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15, ease: [0.32, 0.72, 0, 1] }}
            className="mt-3 text-base text-muted-foreground max-w-xl leading-relaxed"
          >
            HIMATIF ITG 2026/2027
          </motion.p>
        </div>
      </section>

      <section className="pb-24">
        <div className="mx-auto max-w-7xl px-4">
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="aspect-[3/4] bg-[#1a1a1a] rounded-2xl" />
                </div>
              ))}
            </div>
          ) : (
            <motion.div
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="space-y-16"
            >
              {ketuaHimpunan.length > 0 && (
                <div>
                  <SectionHeader title="Ketua Himpunan" accent="orange" />
                  <div className="max-w-sm mx-auto">
                    {ketuaHimpunan.map((member, i) => (
                      <PengurusCard
                        key={member.id}
                        pengurus={member}
                        index={i}
                        onClick={() => setSelectedMember(member)}
                      />
                    ))}
                  </div>
                </div>
              )}
              {pimpinan.length > 0 && (
                <div>
                  <SectionHeader title="Pimpinan" />
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
                    {pimpinan.map((member, i) => (
                      <PengurusCard
                        key={member.id}
                        pengurus={member}
                        index={i}
                        onClick={() => setSelectedMember(member)}
                      />
                    ))}
                  </div>
                </div>
              )}

              {bendaharaSekretaris.length > 0 && (
                <div>
                  <SectionHeader title="Bendahara dan Sekretaris" />
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
                    {bendaharaSekretaris.map((member, i) => (
                      <PengurusCard
                        key={member.id}
                        pengurus={member}
                        index={i}
                        onClick={() => setSelectedMember(member)}
                      />
                    ))}
                  </div>
                </div>
              )}

              {sortedDivisi.map(([divisi, members]) => (
                <div key={divisi}>
                  <SectionHeader title={divisi} />
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
                    {members.map((member, i) => (
                      <PengurusCard
                        key={member.id}
                        pengurus={member}
                        index={i}
                        onClick={() => setSelectedMember(member)}
                      />
                    ))}
                  </div>
                </div>
              ))}

              {pengurus.length === 0 && (
                <p className="text-center text-muted-foreground">Belum ada data pengurus.</p>
              )}
            </motion.div>
          )}
        </div>
      </section>

      <Dialog
        isOpen={!!selectedMember}
        onClose={() => setSelectedMember(null)}
        variant="fullscreen"
        aria-labelledby="member-name"
      >
        {selectedMember && (
          <div className="relative w-full max-w-sm mx-auto max-h-[85vh] aspect-[3/4] bg-black overflow-hidden rounded-2xl">
            {/* Full-bleed background photo */}
            <div className="absolute inset-0">
              {selectedMember.foto ? (
                <img
                  src={assetUrl(selectedMember.foto) || ''}
                  alt={`Foto profil ${selectedMember.nama}`}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-[#1a1a1a] via-[#0c0c0c] to-[#0a0a0a] flex items-center justify-center">
                  <span className="text-[12rem] font-bold text-white/5">{selectedMember.nama.charAt(0)}</span>
                </div>
              )}
            </div>

            {/* Gradient overlay from bottom */}
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/70 via-40% to-transparent pointer-events-none" />

            {/* Content overlay at bottom */}
            <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-5 z-20">
              {/* Name & Position */}
              <h2 id="member-name" className="text-2xl sm:text-3xl font-bold text-white mb-1 leading-tight">
                {selectedMember.nama}
              </h2>
              <p className="text-white/70 text-sm sm:text-base font-medium mb-2">
                {selectedMember.jabatan}
              </p>
              {selectedMember.nama_divisi && (
                <span className="inline-flex items-center px-3 py-1 rounded-full bg-orange-500/20 text-orange-400 border border-orange-500/30 text-xs font-medium mb-4">
                  {selectedMember.nama_divisi}
                </span>
              )}

              {/* Quote */}
              {selectedMember.kutipan && selectedMember.kutipan.trim() !== '' && (
                <div className="mb-4 max-w-md">
                  <blockquote className="border-l-4 border-orange-500 pl-3 py-1">
                    <p className="text-white/60 italic text-xs sm:text-sm leading-relaxed">
                      "{selectedMember.kutipan}"
                    </p>
                  </blockquote>
                </div>
              )}

              {/* Social links as colorful pills */}
              {(selectedMember.instagram || selectedMember.linkedin || selectedMember.github) && (
                <div className="flex items-center gap-4">
                  {selectedMember.instagram && (
                    <a
                      href={`https://instagram.com/${selectedMember.instagram}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-white/60 hover:text-pink-400 transition-colors duration-300"
                    >
                      <InstagramLogo size={24} weight="fill" />
                    </a>
                  )}

                  {selectedMember.linkedin && (
                    <a
                      href={selectedMember.linkedin.startsWith('http') ? selectedMember.linkedin : `https://linkedin.com/in/${selectedMember.linkedin}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-white/60 hover:text-blue-400 transition-colors duration-300"
                    >
                      <LinkedinLogo size={24} weight="fill" />
                    </a>
                  )}

                  {selectedMember.github && (
                    <a
                      href={selectedMember.github.startsWith('http') ? selectedMember.github : `https://github.com/${selectedMember.github}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-white/60 hover:text-white transition-colors duration-300"
                    >
                      <GithubLogo size={24} weight="fill" />
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </Dialog>
    </>
  )
}
