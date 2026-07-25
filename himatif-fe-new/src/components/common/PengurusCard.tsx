import { InstagramLogo, LinkedinLogo, GithubLogo } from '@phosphor-icons/react'
import { motion } from 'framer-motion'
import type { Pengurus } from '@/types'
import { assetUrl } from '@/lib/utils'

interface PengurusCardProps {
  pengurus: Pengurus
  onClick?: () => void
  index?: number
  variant?: 'default' | 'hero'
}

export default function PengurusCard({ pengurus, onClick, index = 0, variant = 'default' }: PengurusCardProps) {
  const fotoUrl = pengurus.foto ? assetUrl(pengurus.foto) : null
  const displayName = pengurus.nama_panggilan || pengurus.nama.split(' ')[0]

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
        <div className="aspect-[21/9] relative overflow-hidden rounded-3xl ring-1 ring-transparent group-hover:ring-orange-500/40 transition-all duration-500">
          {fotoUrl ? (
            <img
              src={fotoUrl}
              alt={pengurus.nama}
              className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-b from-[#1a1a1a] to-[#0c0c0c] flex items-center justify-center">
              <span className="text-7xl font-bold text-muted-foreground/30">{displayName.charAt(0)}</span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/15 to-transparent pointer-events-none" />
          <div className="absolute bottom-0 left-0 right-0 p-6 pointer-events-none">
            <h3 className="text-2xl font-bold text-white drop-shadow-lg">{displayName}</h3>
            <p className="text-lg text-white/80 font-medium drop-shadow-md">{pengurus.jabatan}</p>
            {pengurus.nama_divisi && (
              <p className="text-sm text-white/50 drop-shadow-sm">{pengurus.nama_divisi}</p>
            )}
          </div>
          <div className="absolute top-4 left-4">
            <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-orange-500/20 text-orange-400 border border-orange-500/30">
              Ketua Himpunan
            </span>
          </div>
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
      className="group cursor-pointer"
      onClick={onClick}
    >
      <div className="overflow-hidden rounded-2xl ring-1 ring-transparent group-hover:ring-orange-500/40 transition-all duration-500">
        {/* Foto */}
        <div className="aspect-[3/4] relative overflow-hidden">
          {fotoUrl ? (
            <img
              src={fotoUrl}
              alt={pengurus.nama}
              className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-b from-[#1a1a1a] to-[#0c0c0c] flex items-center justify-center">
              <span className="text-5xl font-bold text-muted-foreground/30">{displayName.charAt(0)}</span>
            </div>
          )}
          {/* Quote overlay on hover */}
          {pengurus.kutipan && pengurus.kutipan.trim() !== '' && (
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4 pointer-events-none">
              <p className="text-white/80 italic text-xs leading-relaxed line-clamp-3">"{pengurus.kutipan}"</p>
            </div>
          )}
        </div>

        {/* Info bawah foto */}
        <div className="p-3">
          <h3 className="text-foreground font-semibold text-sm">{displayName}</h3>
          <p className="text-muted-foreground text-[11px]">{pengurus.jabatan}</p>

          {/* Social icons */}
          {(pengurus.instagram || pengurus.linkedin || pengurus.github) && (
            <div className="flex items-center gap-3 mt-2">
              {pengurus.instagram && (
                <a
                  href={`https://instagram.com/${pengurus.instagram}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="text-muted-foreground hover:text-pink-500 transition-colors"
                >
                  <InstagramLogo size={25} weight="fill" />
                </a>
              )}
              {pengurus.linkedin && (
                <a
                  href={pengurus.linkedin.startsWith('http') ? pengurus.linkedin : `https://linkedin.com/in/${pengurus.linkedin}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="text-muted-foreground hover:text-blue-500 transition-colors"
                >
                  <LinkedinLogo size={25} weight="fill" />
                </a>
              )}
              {pengurus.github && (
                <a
                  href={pengurus.github.startsWith('http') ? pengurus.github : `https://github.com/${pengurus.github}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  <GithubLogo size={25} weight="fill" />
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  )
}
