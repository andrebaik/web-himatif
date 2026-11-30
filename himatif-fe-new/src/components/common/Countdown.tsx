import { useCountdown } from '@/hooks/useCountdown'

interface CountdownProps {
  targetDate: string | Date
  onEnd?: () => void
  /**
   * Selisih waktu server dengan waktu perangkat (ms).
   * Positif berarti jam server lebih maju. Dipakai supaya hitung mundur
   * tetap akurat walau jam pengunjung tidak tepat.
   */
  serverOffsetMs?: number
}

/** Tampilan ringkas — dipakai di panel admin dan tempat yang butuh versi kecil. */
export default function Countdown({ targetDate, onEnd, serverOffsetMs = 0 }: CountdownProps) {
  const { timeLeft } = useCountdown(targetDate, serverOffsetMs, onEnd)

  const units = [
    { label: 'Hari', value: timeLeft.days },
    { label: 'Jam', value: timeLeft.hours },
    { label: 'Menit', value: timeLeft.minutes },
    { label: 'Detik', value: timeLeft.seconds },
  ]

  return (
    <div className="flex gap-4 md:gap-6 justify-center">
      {units.map((unit) => (
        <div key={unit.label} className="text-center">
          <div className="w-16 h-16 md:w-20 md:h-20 rounded-lg bg-white/10 backdrop-blur-xl border border-white/20 flex items-center justify-center">
            <span className="text-2xl md:text-3xl font-bold text-primary tabular-nums">
              {String(unit.value).padStart(2, '0')}
            </span>
          </div>
          <span className="text-xs text-white/70 mt-1 block">{unit.label}</span>
        </div>
      ))}
    </div>
  )
}
