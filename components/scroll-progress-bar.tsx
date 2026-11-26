'use client'

import { useEffect, useRef } from 'react'

export function ScrollProgressBar() {
  const barRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const bar = barRef.current
    if (!bar) return

    const update = (progress: number) => {
      const clamped = Math.min(1, Math.max(0, progress))
      // Hardware-accelerated GPU translation:
      // at progress = 0: translate -100% (hidden to left)
      // at progress = 1: translate 0% (fully covering width)
      bar.style.transform = `translate3d(${(clamped - 1) * 100}%, 0, 0)`
    }

    const calculateNative = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight
      if (maxScroll <= 0) {
        update(0)
        return
      }
      const currentScroll = window.scrollY || document.documentElement.scrollTop
      update(currentScroll / maxScroll)
    }

    // Connect to Lenis
    let unsubscribeLenis: (() => void) | undefined

    const attachLenis = (lenisInstance: any) => {
      if (!lenisInstance || typeof lenisInstance.on !== 'function') return
      if (unsubscribeLenis) unsubscribeLenis()

      const onLenisScroll = (e: any) => {
        if (typeof e?.progress === 'number') {
          update(e.progress)
        } else if (typeof e?.scroll === 'number' && typeof e?.limit === 'number' && e.limit > 0) {
          update(e.scroll / e.limit)
        } else {
          calculateNative()
        }
      }

      unsubscribeLenis = lenisInstance.on('scroll', onLenisScroll)
      if (typeof lenisInstance.progress === 'number') {
        update(lenisInstance.progress)
      }
    }

    // Check if lenis is already on window
    const currentLenis = (window as any).lenis
    if (currentLenis) {
      attachLenis(currentLenis)
    }

    // Listen for custom lenis:ready event if initialized later
    const handleLenisReady = (e: Event) => {
      const customEvent = e as CustomEvent
      attachLenis(customEvent.detail || (window as any).lenis)
    }
    window.addEventListener('lenis:ready', handleLenisReady)

    // Window scroll and resize fallback
    const onWindowScroll = () => {
      if (!(window as any).lenis) {
        calculateNative()
      }
    }

    window.addEventListener('scroll', onWindowScroll, { passive: true })
    window.addEventListener('resize', calculateNative)

    // Initial calculation
    calculateNative()

    return () => {
      if (unsubscribeLenis) unsubscribeLenis()
      window.removeEventListener('lenis:ready', handleLenisReady)
      window.removeEventListener('scroll', onWindowScroll)
      window.removeEventListener('resize', calculateNative)
    }
  }, [])

  return (
    <div
      className="fixed top-0 left-0 right-0 h-[3px] md:h-[4px] z-[100] pointer-events-none overflow-hidden"
      aria-hidden="true"
    >
      {/* Hardware-accelerated Theme Blue Progress Bar (Active fill only, no static track line, no shadow) */}
      <div
        ref={barRef}
        className="w-full h-full relative will-change-transform"
        style={{
          transform: 'translate3d(-100%, 0, 0)',
          background: 'linear-gradient(90deg, var(--accent-cyan, #0284c7) 0%, var(--accent-blue, #2563eb) 100%)',
          boxShadow: 'none',
        }}
      />
    </div>
  )
}

export default ScrollProgressBar
