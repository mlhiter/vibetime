import { useEffect, useState } from 'react'

import type { MetricFormat } from '../types/dashboard'

export interface CountUpOptions {
  delayMs?: number
  durationMs?: number
}

export function formatMetricValue(value: number, format: MetricFormat) {
  if (format === 'compact') {
    return new Intl.NumberFormat('en-US', {
      notation: 'compact',
      maximumFractionDigits: 1,
    }).format(value)
  }

  if (format === 'integer') {
    return Math.round(value).toString()
  }

  return value.toFixed(1)
}

function prefersReducedMotion() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false
  }

  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function useCountUp(
  targetValue: number,
  format: MetricFormat,
  options: CountUpOptions = {}
) {
  const { delayMs = 320, durationMs = 720 } = options
  const reduceMotion = prefersReducedMotion()
  const [displayValue, setDisplayValue] = useState(() =>
    formatMetricValue(reduceMotion ? targetValue : 0, format)
  )

  useEffect(() => {
    if (reduceMotion) {
      return undefined
    }

    let rafId = 0
    let timeoutId = 0
    const startAt = typeof performance !== 'undefined' ? performance.now() : Date.now()

    const tick = (now: number) => {
      const progress = Math.min((now - startAt) / durationMs, 1)
      const eased = 1 - (1 - progress) ** 4
      const next = targetValue * eased
      setDisplayValue(formatMetricValue(next, format))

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
    return formatMetricValue(targetValue, format)
  }

  return displayValue
}
