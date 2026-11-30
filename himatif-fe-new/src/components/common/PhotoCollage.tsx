import { useRef } from 'react'
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion'

interface PhotoCollageProps {
  photos: string[]
}

// Latar kolase foto pengurus untuk kepala halaman: dua baris foto asli yang
// bergeser parallax saat halaman di-scroll. Murni dekoratif (alt kosong,
// aria-hidden, pointer-events-none); overlay gradasi di atasnya menjaga
// kontras teks header. Hilang sendiri kalau tidak ada foto sama sekali.
export default function PhotoCollage({ photos }: PhotoCollageProps) {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  })

  // Parallax: blok foto turun lebih lambat dari halaman. Gerak horizontal
  // tiap baris ditangani animasi CSS marquee (atas ke kanan, bawah ke kiri).
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '30%'])

  if (photos.length === 0) return null

  const rowA = [...photos, ...photos]
  const rowB = [...[...photos].reverse(), ...[...photos].reverse()]

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="absolute inset-0 overflow-hidden pointer-events-none"
    >
      <motion.div
        style={reduce ? undefined : { y }}
        className="absolute inset-0 flex flex-col justify-center gap-3"
      >
        <div className="flex gap-3 w-max animate-marquee-right">
          {rowA.map((src, i) => (
            <img
              key={`a-${i}`}
              src={src}
              alt=""
              className="w-40 md:w-52 aspect-[3/4] object-cover rounded-xl opacity-50"
            />
          ))}
        </div>
        <div className="flex gap-3 w-max ml-[-6rem] animate-marquee-left">
          {rowB.map((src, i) => (
            <img
              key={`b-${i}`}
              src={src}
              alt=""
              className="w-40 md:w-52 aspect-[3/4] object-cover rounded-xl opacity-30"
            />
          ))}
        </div>
      </motion.div>

      <div className="absolute inset-0 bg-gradient-to-b from-background/90 via-background/70 to-background" />
    </div>
  )
}
