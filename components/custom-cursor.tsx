'use client'

import { useEffect, useRef } from 'react'

export function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)
  const ringInnerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Only enable on desktop/devices with a fine pointer (mouse), not touchscreens
    if (typeof window === 'undefined' || !window.matchMedia('(pointer: fine)').matches) {
      return
    }

    const dot = dotRef.current
    const ring = ringRef.current
    const ringInner = ringInnerRef.current
    if (!dot || !ring || !ringInner) return

    let mouseX = -100
    let mouseY = -100
    let ringX = -100
    let ringY = -100
    let isVisible = false
    let rafId: number

    const onMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX
      mouseY = e.clientY

      // Dot tracks cursor instantly
      dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`

      if (!isVisible) {
        isVisible = true
        dot.style.opacity = '1'
        ring.style.opacity = '1'
        ringX = mouseX
        ringY = mouseY
      }
    }

    const onMouseDown = () => {
      if (ringInnerRef.current) {
        ringInnerRef.current.style.transform = 'scale(0.8)'
      }
    }

    const onMouseUp = () => {
      if (ringInnerRef.current) {
        ringInnerRef.current.style.transform = 'scale(1)'
      }
    }

    const onMouseLeave = () => {
      isVisible = false
      dot.style.opacity = '0'
      ring.style.opacity = '0'
      if (ringInnerRef.current) {
        ringInnerRef.current.style.transform = 'scale(1)'
      }
    }

    const onMouseEnter = () => {
      isVisible = true
      dot.style.opacity = '1'
      ring.style.opacity = '1'
    }

    // Smooth trailing lerp loop
    const render = () => {
      ringX += (mouseX - ringX) * 0.16
      ringY += (mouseY - ringY) * 0.16

      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`

      rafId = requestAnimationFrame(render)
    }

    window.addEventListener('mousemove', onMouseMove, { passive: true })
    window.addEventListener('mousedown', onMouseDown)
    window.addEventListener('mouseup', onMouseUp)
    document.addEventListener('mouseleave', onMouseLeave)
    document.addEventListener('mouseenter', onMouseEnter)

    rafId = requestAnimationFrame(render)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('mousedown', onMouseDown)
      window.removeEventListener('mouseup', onMouseUp)
      document.removeEventListener('mouseleave', onMouseLeave)
      document.removeEventListener('mouseenter', onMouseEnter)
    }
  }, [])

  return (
    <>
      {/* Outer Follower Ring - clean outline, no background gradient */}
      <div
        ref={ringRef}
        aria-hidden="true"
        className="fixed top-0 left-0 pointer-events-none z-[9999] -translate-x-1/2 -translate-y-1/2 opacity-0 transition-opacity duration-300 will-change-transform"
        style={{
          width: '32px',
          height: '32px',
        }}
      >
        <div
          ref={ringInnerRef}
          className="w-full h-full rounded-full transition-transform duration-150 ease-out"
          style={{
            border: '1.5px solid var(--accent-cyan)',
            backgroundColor: 'transparent',
            boxShadow: 'none',
            transform: 'scale(1)',
          }}
        />
      </div>

      {/* Center Precision Dot */}
      <div
        ref={dotRef}
        aria-hidden="true"
        className="fixed top-0 left-0 pointer-events-none z-[9999] -translate-x-1/2 -translate-y-1/2 opacity-0 transition-opacity duration-300 will-change-transform"
        style={{
          width: '5px',
          height: '5px',
        }}
      >
        <div
          className="w-full h-full rounded-full"
          style={{
            backgroundColor: 'var(--accent-blue)',
          }}
        />
      </div>
    </>
  )
}

export default CustomCursor
