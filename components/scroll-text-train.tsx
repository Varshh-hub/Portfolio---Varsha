'use client'

import React, { useEffect, useRef } from 'react'
import { Sparkles } from 'lucide-react'

interface ScrollTextTrainProps {
  items?: string[]
  direction?: 'left' | 'right'
  speed?: number // seconds per cycle
  scrollMultiplier?: number // parallax shift on scroll
  className?: string
  badgeLabel?: string
}

export function ScrollTextTrain({
  items = [
    'ABOUT ME',
    'BIOGRAPHY & VISION',
    'DATA SCIENCE',
    'MACHINE LEARNING',
    'AI ENGINEER',
    'WHO I AM',
    'PROBLEM SOLVER',
  ],
  direction = 'left',
  speed = 28,
  scrollMultiplier = 0.35,
  className = '',
  badgeLabel = 'SECTION',
}: ScrollTextTrainProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const parallaxRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // On mobile / touch screens, disable JS scroll parallax to run purely on GPU CSS keyframes (eliminating all lag and stutter)
    const isMobile =
      typeof window !== 'undefined' &&
      (window.innerWidth < 768 || ('ontouchstart' in window && window.innerWidth < 1024))

    if (isMobile) {
      return
    }

    let ticking = false

    const updatePosition = () => {
      if (!containerRef.current || !parallaxRef.current) {
        ticking = false
        return
      }

      const rect = containerRef.current.getBoundingClientRect()
      const windowHeight = window.innerHeight || 800

      // Only calculate & transform if the element is inside or near the viewport
      if (rect.bottom >= -50 && rect.top <= windowHeight + 50) {
        // Progress from 0 (enters bottom) to 1 (leaves top)
        const progress = (windowHeight - rect.top) / (windowHeight + rect.height)
        const shift =
          (progress - 0.5) * 260 * (direction === 'left' ? -1 : 1) * scrollMultiplier

        // Direct GPU style mutation — ZERO React state re-renders during scrolling!
        parallaxRef.current.style.transform = `translate3d(${shift.toFixed(1)}px, 0, 0)`
      }

      ticking = false
    }

    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(updatePosition)
        ticking = true
      }
    }

    // Attach to Lenis if available or native passive scroll
    let unsubscribeLenis: (() => void) | undefined

    const attachLenis = (lenisInstance: any) => {
      if (!lenisInstance || typeof lenisInstance.on !== 'function') return
      if (unsubscribeLenis) unsubscribeLenis()
      unsubscribeLenis = () => {
        if (typeof lenisInstance.off === 'function') {
          lenisInstance.off('scroll', onScroll)
        }
      }
      lenisInstance.on('scroll', onScroll)
      window.removeEventListener('scroll', onScroll)
    }

    const currentLenis = (window as any).lenis
    if (currentLenis) {
      attachLenis(currentLenis)
    } else {
      window.addEventListener('scroll', onScroll, { passive: true })
    }

    const handleLenisReady = (e: Event) => {
      const customEvent = e as CustomEvent
      attachLenis(customEvent.detail || (window as any).lenis)
    }
    window.addEventListener('lenis:ready', handleLenisReady)

    // Initial position
    updatePosition()

    return () => {
      if (unsubscribeLenis) unsubscribeLenis()
      window.removeEventListener('lenis:ready', handleLenisReady)
      window.removeEventListener('scroll', onScroll)
    }
  }, [direction, scrollMultiplier])

  // Duplicate items 3 times for wide displays (avoids excessive DOM node overhead)
  const loopItems = [...items, ...items, ...items]

  const animationClass =
    direction === 'left' ? 'animate-text-train-left' : 'animate-text-train-right'

  return (
    <div
      ref={containerRef}
      className={`relative w-full overflow-hidden select-none py-3 sm:py-4 border-y border-[var(--border-subtle)] bg-[var(--bg-canvas)]/90 ${className}`}
      style={{ contain: 'paint' }}
    >
      {/* Left/Right Edge Smooth Fade Masks */}
      <div className="pointer-events-none absolute inset-y-0 left-0 w-12 sm:w-24 bg-gradient-to-r from-[var(--bg-canvas)] to-transparent z-10" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-12 sm:w-24 bg-gradient-to-l from-[var(--bg-canvas)] to-transparent z-10" />

      {/* Decorative Track Hairlines */}
      <div className="absolute top-0.5 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[var(--accent-cyan)]/20 to-transparent pointer-events-none" />
      <div className="absolute bottom-0.5 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[var(--accent-cyan)]/20 to-transparent pointer-events-none" />

      {/* Outer Parallax Scroll Wrapper - Direct GPU Transform (No React State Lag) */}
      <div
        ref={parallaxRef}
        className="will-change-transform"
        style={{ transform: 'translate3d(0, 0, 0)' }}
      >
        {/* Inner Continuous Marquee Track */}
        <div
          className={`flex items-center gap-6 sm:gap-10 w-max ${animationClass}`}
          style={{ animationDuration: `${speed}s` }}
        >
          {loopItems.map((item, idx) => {
            const isEven = idx % 2 === 0
            const isHighlight = idx % 3 === 0

            return (
              <div
                key={`${item}-${idx}`}
                className="flex items-center gap-6 sm:gap-10 shrink-0 group/train"
              >
                {/* Text Carriage */}
                <span
                  className={`font-train text-lg sm:text-2xl md:text-3xl lg:text-4xl font-extrabold tracking-tight uppercase transition-colors duration-200 ${
                    isHighlight
                      ? 'bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#38bdf8] bg-clip-text text-transparent'
                      : isEven
                      ? 'text-[var(--text-primary)] group-hover/train:text-[#0284c7]'
                      : 'text-sky-600/80 dark:text-sky-400/80 group-hover/train:text-[#0284c7]'
                  }`}
                >
                  {item}
                </span>

                {/* Coupler / Sparkle Divider */}
                <div className="flex items-center gap-2 text-[#0284c7]">
                  <Sparkles
                    size={14}
                    className="text-[#0284c7] shrink-0 opacity-75"
                  />
                  {badgeLabel && isHighlight && (
                    <span className="hidden sm:inline-block px-2 py-0.5 rounded-full text-[9px] font-mono font-bold tracking-wider bg-[var(--bg-pill)] text-[var(--accent-cyan)] border border-[var(--border-subtle)]">
                      {badgeLabel}
                    </span>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
