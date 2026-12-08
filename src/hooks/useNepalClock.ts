import { useEffect, useState } from 'react'
import { getNepalDateTimeInfo, type NepalDateTimeInfo } from '../lib/nepaliDate'

/**
 * Live 1-second clock synchronized to Asia/Kathmandu (Nepal Standard Time).
 */
export function useNepalClock(): NepalDateTimeInfo {
  const [info, setInfo] = useState<NepalDateTimeInfo>(() => getNepalDateTimeInfo(new Date()))

  useEffect(() => {
    let intervalId: number | undefined
    const tick = () => setInfo(getNepalDateTimeInfo(new Date()))

    // Align first tick near the next second boundary for smooth updates
    const msUntilNextSecond = 1000 - (Date.now() % 1000)
    const timeoutId = window.setTimeout(() => {
      tick()
      intervalId = window.setInterval(tick, 1000)
    }, msUntilNextSecond)

    return () => {
      window.clearTimeout(timeoutId)
      if (intervalId !== undefined) {
        window.clearInterval(intervalId)
      }
    }
  }, [])

  return info
}
