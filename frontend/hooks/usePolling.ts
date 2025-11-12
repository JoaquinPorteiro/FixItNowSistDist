import { useEffect, useRef, useCallback } from 'react'

interface UsePollingOptions {
  interval?: number
  enabled?: boolean
}

export function usePolling(
  callback: () => void | Promise<void>,
  { interval = 3000, enabled = true }: UsePollingOptions = {}
) {
  const savedCallback = useRef(callback)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  // Remember the latest callback
  useEffect(() => {
    savedCallback.current = callback
  }, [callback])

  // Set up the interval
  useEffect(() => {
    if (!enabled) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
      return
    }

    const tick = async () => {
      await savedCallback.current()
    }

    intervalRef.current = setInterval(tick, interval)

    // Call immediately on mount
    tick()

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [interval, enabled])

  const stop = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
  }, [])

  const start = useCallback(() => {
    if (!intervalRef.current && enabled) {
      intervalRef.current = setInterval(() => savedCallback.current(), interval)
    }
  }, [interval, enabled])

  return { stop, start }
}
