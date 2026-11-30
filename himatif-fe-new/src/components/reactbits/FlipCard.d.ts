import type { CSSProperties, ReactElement, ReactNode } from 'react'

export interface FlipCardProps {
  /** Isi sisi depan kartu. */
  front?: ReactNode
  /** Isi sisi belakang kartu. */
  back?: ReactNode
  /** State terkontrol: true menampilkan sisi belakang. */
  flipped?: boolean
  /** Mulai dari sisi belakang. */
  defaultFlipped?: boolean
  /** Dipanggil saat kartu berbalik ke sisi lain. */
  onFlipChange?: (flipped: boolean) => void
  /** Sumbu putar: 'y' menyamping (drag horizontal), 'x' ke atas (drag vertikal). */
  axis?: 'y' | 'x'
  flipOnClick?: boolean
  draggable?: boolean
  /** Piksel drag untuk setengah putaran. 0 memakai lebar/tinggi kartu. */
  dragDistance?: number
  tilt?: boolean
  tiltMax?: number
  glare?: boolean
  glareOpacity?: number
  hoverScale?: number
  perspective?: number
  stiffness?: number
  damping?: number
  /** Lebar kartu dalam px atau nilai CSS seperti '100%'. */
  width?: number | string
  /** Tinggi kartu dalam px atau nilai CSS seperti '100%'. */
  height?: number | string
  radius?: number
  background?: string
  color?: string
  shadow?: boolean
  shadowColor?: string
  shadowOpacity?: number
  disabled?: boolean
  ariaLabel?: string
  className?: string
  style?: CSSProperties
}

export default function FlipCard(props: FlipCardProps): ReactElement
