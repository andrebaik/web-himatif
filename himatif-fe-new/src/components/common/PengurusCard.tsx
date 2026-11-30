import { InstagramLogo, LinkedinLogo, GithubLogo } from '@phosphor-icons/react'
import { motion } from 'framer-motion'
import FlipCard from '@/components/reactbits/FlipCard'
import type { Pengurus } from '@/types'
import { assetUrl } from '@/lib/utils'

interface PengurusCardProps {
  pengurus: Pengurus
  onClick?: () => void
  index?: number
  variant?: 'default' | 'hero'
}

const stop = (e: React.SyntheticEvent) => e.stopPropagation()

function SocialLinks({ pengurus, light = false }: { pengurus: Pengurus; light?: boolean }) {
  if (!pengurus.instagram && !pengurus.linkedin && !pengurus.github) return null

  const base = light ? 'text-white/70' : 'text-muted-foreground'

  return (
    <div className="flex items-center gap-3" onPointerDown={stop} onClick={stop}>
      {pengurus.instagram && (
        <a
          href={`https://instagram.com/${pengurus.instagram}`}
          target="_blank"
          rel="noopener noreferrer"
          className={`${base} transition-colors hover:text-pink-500`}
          aria-label={`Instagram ${pengurus.nama}`}
        >
          <InstagramLogo size={22} weight="fill" />
        </a>
      )}
      {pengurus.linkedin && (
        <a
          href={pengurus.linkedin.startsWith('http') ? pengurus.linkedin : `https://linkedin.com/in/${pengurus.linkedin}`}
          target="_blank"
          rel="noopener noreferrer"
          className={`${base} transition-colors hover:text-blue-500`}
          aria-label={`LinkedIn ${pengurus.nama}`}
        >
          <LinkedinLogo size={22} weight="fill" />
        </a>
      )}
      {pengurus.github && (
        <a
          href={pengurus.github.startsWith('http') ? pengurus.github : `https://github.com/${pengurus.github}`}
          target="_blank"
          rel="noopener noreferrer"
          className={`${base} transition-colors hover:text-foreground`}
          aria-label={`GitHub ${pengurus.nama}`}
        >
          <GithubLogo size={22} weight="fill" />
        </a>
      )}
    </div>
  )
}

function Photo({ url, alt, name }: { url: string | null; alt: string; name: string }) {
  if (url) {
    return (
      <img
        src={url}
        alt={alt}
        className="h-full w-full select-none object-cover"
        draggable={false}
        loading="lazy"
      />
    )
  }
  return (
    <div className="flex h-full w-full items-center justify-center bg-gradient-to-b from-[#1a1a1a] to-[#0c0c0c]">
      <span className="text-6xl font-bold text-muted-foreground/30">{name.charAt(0)}</span>
    </div>
  )
}

export default function PengurusCard({ pengurus, onClick, index = 0, variant = 'default' }: PengurusCardProps) {
  const fotoUrl = pengurus.foto ? assetUrl(pengurus.foto) : null
  const fotoBelakangUrl = pengurus.foto_belakang ? assetUrl(pengurus.foto_belakang) : null
  const displayName = pengurus.nama_panggilan || pengurus.nama.split(' ')[0]
  const hasQuote = Boolean(pengurus.kutipan && pengurus.kutipan.trim() !== '')

  const ariaLabel = `${pengurus.nama}, ${pengurus.jabatan}. Klik atau geser untuk melihat sisi sebaliknya.`

  if (variant === 'hero') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-30px' }}
        transition={{ duration: 0.5, delay: index * 0.04, ease: [0.32, 0.72, 0, 1] }}
        className="group cursor-pointer"
        onClick={onClick}
      >
        <div className="aspect-[16/10] w-full sm:aspect-[21/9]">
          <FlipCard
            width="100%"
            height="100%"
            radius={24}
            background="#0f0f0f"
            ariaLabel={ariaLabel}
            className="w-full"
            front={
              <div className="relative h-full w-full">
                <Photo url={fotoUrl} alt={`Foto ${pengurus.nama}`} name={displayName} />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="pointer-events-none absolute bottom-0 left-0 right-0 p-6">
                  <h3 className="text-2xl font-bold text-white drop-shadow-lg">{displayName}</h3>
                  <p className="text-lg font-medium text-white/80 drop-shadow-md">{pengurus.jabatan}</p>
                  {pengurus.nama_divisi && <p className="text-sm text-white/50 drop-shadow-sm">{pengurus.nama_divisi}</p>}
                </div>
                <span className="absolute left-4 top-4 inline-block rounded-full border border-orange-500/30 bg-orange-500/20 px-3 py-1 text-xs font-bold text-orange-400">
                  Ketua Himpunan
                </span>
              </div>
            }
            back={
              <div className="relative h-full w-full">
                <Photo url={fotoBelakangUrl} alt={`Foto belakang ${pengurus.nama}`} name={displayName} />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black via-black/70 to-transparent" />
                <div className="absolute inset-0 flex flex-col justify-end p-6">
                  <h3 className="text-2xl font-bold text-white">{pengurus.nama}</h3>
                  <p className="text-sm font-medium text-orange-400">{pengurus.jabatan}</p>
                  {hasQuote && (
                    <p className="mt-2 max-w-lg text-sm italic leading-relaxed text-white/70 line-clamp-2">
                      &ldquo;{pengurus.kutipan}&rdquo;
                    </p>
                  )}
                  <div className="mt-3">
                    <SocialLinks pengurus={pengurus} light />
                  </div>
                </div>
              </div>
            }
          />
        </div>
      </motion.div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-30px' }}
      transition={{ duration: 0.5, delay: index * 0.04, ease: [0.32, 0.72, 0, 1] }}
      className="group"
    >
      <div className="aspect-[3/4] w-full">
        <FlipCard
          width="100%"
          height="100%"
          radius={16}
          background="#0f0f0f"
          ariaLabel={ariaLabel}
          className="w-full"
          front={
            <div className="relative h-full w-full">
              <Photo url={fotoUrl} alt={`Foto ${pengurus.nama}`} name={displayName} />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
              <div className="pointer-events-none absolute bottom-0 left-0 right-0 p-3">
                <h3 className="text-sm font-semibold text-white">{displayName}</h3>
                <p className="text-[11px] text-white/70">{pengurus.jabatan}</p>
              </div>
            </div>
          }
          back={
            <div className="relative h-full w-full">
              <Photo url={fotoBelakangUrl} alt={`Foto belakang ${pengurus.nama}`} name={displayName} />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black via-black/75 to-black/20" />
              <div className="absolute inset-0 flex flex-col justify-end p-3">
                <h3 className="text-sm font-semibold text-white">{pengurus.nama}</h3>
                <p className="text-[11px] text-orange-400">{pengurus.jabatan}</p>
                {pengurus.nama_divisi && <p className="text-[10px] text-white/50">{pengurus.nama_divisi}</p>}
                {hasQuote && (
                  <p className="mt-1.5 text-[11px] italic leading-snug text-white/70 line-clamp-3">
                    &ldquo;{pengurus.kutipan}&rdquo;
                  </p>
                )}
                <div className="mt-2">
                  <SocialLinks pengurus={pengurus} light />
                </div>
              </div>
            </div>
          }
        />
      </div>
    </motion.div>
  )
}
