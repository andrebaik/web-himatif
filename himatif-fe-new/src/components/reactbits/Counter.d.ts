import type { CSSProperties, ReactElement, ReactNode } from 'react'

export interface CounterProps {
  /** Angka yang ditampilkan. Setiap digit bergulir saat nilai berubah. */
  value?: number
  /** Locale untuk pemisah ribuan, simbol, dan angka. */
  locale?: string
  /** Opsi format Intl.NumberFormat (mata uang, persen, notasi ringkas, dll). */
  format?: Intl.NumberFormatOptions
  /** Jumlah desimal tetap. */
  decimals?: number
  /** Padding nol di depan bagian bilangan bulat. */
  minDigits?: number
  prefix?: ReactNode
  suffix?: ReactNode
  /** Arah gulir digit. */
  direction?: 'auto' | 'up' | 'down' | 'shortest'
  /** Durasi gulir kira-kira, dalam detik. */
  duration?: number
  /** Overshoot digit sebelum diam, 0–0.9. */
  bounce?: number
  /** Jeda antar digit bersebelahan, dalam detik. */
  stagger?: number
  /** Blur digit saat berputar cepat. */
  motionBlur?: boolean
  /** Putar semua digit sekali saat pertama terlihat di viewport. */
  intro?: boolean
  /** Jarak (em) digit bergulir melewati tepi sebelum memudar. */
  fade?: number
  /** Ukuran font dalam px, atau ukuran CSS seperti 'inherit'. */
  fontSize?: number | string
  fontWeight?: number | string
  textColor?: string
  /** Jarak antar digit dan simbol, dalam px. */
  gap?: number
  /** Tambahan tinggi tiap kotak digit, dalam px. */
  padding?: number
  tabular?: boolean
  digitStyle?: CSSProperties
  className?: string
  style?: CSSProperties
}

export default function Counter(props: CounterProps): ReactElement
