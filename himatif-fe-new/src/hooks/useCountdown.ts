import { useCallback, useEffect, useRef, useState } from 'react'

export interface TimeLeft {
  days: number
  hours: number
  minutes: number
  seconds: number
}

const EMPTY: TimeLeft = { days: 0, hours: 0, minutes: 0, seconds: 0 }

/**
 * Logika hitung mundur yang dipakai bersama oleh `Countdown` dan `FlipCountdown`.
 *
 * `serverOffsetMs` adalah selisih jam server dengan jam perangkat (ms).
 * Positif berarti jam server lebih maju, sehingga hitung mundur tetap akurat
 * walau jam pengunjung tidak tepat.
 */
export function useCountdown(
  targetDate: string | Date,
  serverOffsetMs = 0,
  onEnd?: () => void,
) {
  const calculateTimeLeft = useCallback((): TimeLeft => {
    const target = new Date(targetDate).getTime()
    if (Number.isNaN(target)) return EMPTY

    const difference = target - (Date.now() + serverOffsetMs)
    if (difference <= 0) return EMPTY

    return {
      days: Math.floor(difference / (1000 * 60 * 60 * 24)),
      hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((difference / (1000 * 60)) % 60),
      seconds: Math.floor((difference / 1000) % 60),
    }
  }, [targetDate, serverOffsetMs])

  const [timeLeft, setTimeLeft] = useState<TimeLeft>(calculateTimeLeft)
  const firedRef = useRef(false)

  useEffect(() => {
    setTimeLeft(calculateTimeLeft())
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft())
    }, 1000)
    return () => clearInterval(timer)
  }, [calculateTimeLeft])

  // Saat tab kembali aktif, langsung sinkronkan supaya tidak terlihat "beku".
  useEffect(() => {
    const sync = () => setTimeLeft(calculateTimeLeft())
    window.addEventListener('focus', sync)
    document.addEventListener('visibilitychange', sync)
    return () => {
      window.removeEventListener('focus', sync)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [calculateTimeLeft])

  const isFinished =
    timeLeft.days === 0 &&
    timeLeft.hours === 0 &&
    timeLeft.minutes === 0 &&
    timeLeft.seconds === 0

  useEffect(() => {
    if (isFinished && !firedRef.current) {
      firedRef.current = true
      onEnd?.()
    }

    if (!isFinished) {
      firedRef.current = false
    }
  }, [isFinished, onEnd])

  return { timeLeft, isFinished }
}
