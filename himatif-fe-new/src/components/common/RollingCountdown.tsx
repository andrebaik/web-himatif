import { Fragment } from 'react'
import { motion } from 'framer-motion'
import Counter from '@/components/reactbits/Counter'
import { useCountdown, type TimeLeft } from '@/hooks/useCountdown'

interface RollingCountdownProps {
  targetDate: string | Date
  onEnd?: () => void
  /** Selisih jam server dengan jam perangkat (ms). */
  serverOffsetMs?: number
  size?: 'md' | 'lg'
  /** Putar digit sekali saat pertama terlihat. */
  intro?: boolean
}

const SIZES = {
  md: {
    flex: 'gap-2 sm:gap-3',
    tile: 'rounded-xl px-3 py-2 sm:px-4 sm:py-2.5',
    digit: 'text-2xl sm:text-3xl',
    label: 'text-[0.55rem] tracking-[0.25em]',
    dot: 'h-1 w-1',
    sep: 'gap-1 -translate-y-1.5',
  },
  lg: {
    flex: 'gap-2.5 sm:gap-4 md:gap-5',
    tile: 'rounded-2xl px-4 py-3 sm:px-5 sm:py-4 md:px-6',
    digit: 'text-4xl sm:text-5xl md:text-6xl',
    label: 'text-[0.6rem] tracking-[0.3em]',
    dot: 'h-1.5 w-1.5',
    sep: 'gap-1.5 -translate-y-2 md:-translate-y-2.5',
  },
}

interface TileProps {
  value: number
  label: string
  size: keyof typeof SIZES
  accent?: boolean
  intro: boolean
}

function Tile({ value, label, size, accent = false, intro }: TileProps) {
  const s = SIZES[size]

  return (
    <div className="flex flex-col items-center">
      <div
        className={[
          'relative border bg-gradient-to-b from-[#1f1f1f] via-[#171717] to-[#0d0d0d] font-mono text-foreground',
          s.digit,
          s.tile,
          accent
            ? 'border-orange-500/40 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.10),0_0_40px_-12px_rgba(249,115,22,0.65)]'
            : 'border-white/10 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08),0_18px_40px_-26px_rgba(0,0,0,0.95)]',
        ].join(' ')}
      >
        {/* kilau tepi atas & bawah */}
        <span className="pointer-events-none absolute inset-x-2 top-0 h-px rounded-full bg-white/15" />
        <span className="pointer-events-none absolute inset-x-2 bottom-0 h-px rounded-full bg-black/60" />

        <Counter
          value={value}
          minDigits={2}
          format={{ useGrouping: false }}
          duration={0.55}
          bounce={0.22}
          stagger={0.03}
          fade={0.28}
          padding={2}
          fontSize="inherit"
          fontWeight={700}
          intro={intro}
          className="leading-none tabular-nums"
        />
      </div>

      <span className={`mt-2 uppercase text-muted-foreground/80 ${s.label}`}>{label}</span>
    </div>
  )
}

function Separator({ size }: { size: keyof typeof SIZES }) {
  const s = SIZES[size]

  return (
    <div className={`flex flex-col items-center self-center ${s.sep}`} aria-hidden="true">
      <motion.span
        className={`rounded-full bg-orange-500/70 ${s.dot}`}
        animate={{ opacity: [1, 0.25, 1] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.span
        className={`rounded-full bg-orange-500/70 ${s.dot}`}
        animate={{ opacity: [1, 0.25, 1] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut', delay: 0.45 }}
      />
    </div>
  )
}

const ORDER: Array<{ key: keyof TimeLeft; label: string }> = [
  { key: 'days', label: 'Hari' },
  { key: 'hours', label: 'Jam' },
  { key: 'minutes', label: 'Menit' },
  { key: 'seconds', label: 'Detik' },
]

/**
 * Hitung mundur dengan angka yang bergulir (<Counter /> dari React Bits):
 * tiap satuan punya papan digit sendiri, dan hanya digit yang berubah yang
 * berputar — dengan blur gerak serta overshoot halus.
 */
export default function RollingCountdown({
  targetDate,
  onEnd,
  serverOffsetMs = 0,
  size = 'lg',
  intro = true,
}: RollingCountdownProps) {
  const { timeLeft } = useCountdown(targetDate, serverOffsetMs, onEnd)
  const s = SIZES[size]

  return (
    <div className={`flex items-start justify-center ${s.flex}`} role="timer" aria-live="off">
      {ORDER.map((unit, index) => (
        <Fragment key={unit.key}>
          {index > 0 && <Separator size={size} />}
          <Tile
            value={timeLeft[unit.key]}
            label={unit.label}
            size={size}
            accent={unit.key === 'seconds'}
            intro={intro}
          />
        </Fragment>
      ))}
    </div>
  )
}
