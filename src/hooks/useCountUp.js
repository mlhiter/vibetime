import { useEffect, useState } from 'react'

function formatValue(value, format) {
  if (format === 'compact') {
    return new Intl.NumberFormat('en-US', {
      notation: 'compact',
      maximumFractionDigits: 1
    }).format(value)
  }

  if (format === 'integer') {
    return Math.round(value).toString()
  }

  return value.toFixed(1)
}

export function useCountUp(targetValue, format, options = {}) {
  const { delayMs = 320, durationMs = 720 } = options
  const supportsMatchMedia = typeof window !== 'undefined' && typeof window.matchMedia === 'function'
  const reduceMotion = supportsMatchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false
  const [displayValue, setDisplayValue] = useState(() => formatValue(reduceMotion ? targetValue : 0, format))

  useEffect(() => {
    if (reduceMotion) {
      return undefined
    }

    let rafId = 0
    let timeoutId = 0
    const startAt = typeof performance !== 'undefined' ? performance.now() : Date.now()

    const tick = (now) => {
      const progress = Math.min((now - startAt) / durationMs, 1)
      const eased = 1 - Math.pow(1 - progress, 4)
      const next = targetValue * eased
      setDisplayValue(formatValue(next, format))

      if (progress < 1) {
        rafId = requestAnimationFrame(tick)
      }
    }

    timeoutId = window.setTimeout(() => {
      rafId = requestAnimationFrame(tick)
    }, delayMs)

    return () => {
      window.clearTimeout(timeoutId)
      cancelAnimationFrame(rafId)
    }
  }, [delayMs, durationMs, format, reduceMotion, targetValue])

  if (reduceMotion) {
    return formatValue(targetValue, format)
  }

  return displayValue
}
