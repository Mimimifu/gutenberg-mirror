'use client'

import { useEffect } from 'react'

export function ServiceWorker() {
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').then(() => navigator.serviceWorker.ready).then(registration => {
        const urls = performance.getEntriesByType('resource').map(entry => entry.name)
        registration.active?.postMessage({ type: 'CACHE_VISITED', urls })
      }).catch(() => {})
    }
  }, [])
  return null
}
