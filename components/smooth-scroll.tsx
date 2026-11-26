'use client'

import { useEffect } from 'react'
import Lenis from 'lenis'

export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Only enable Lenis smooth scrolling on desktop devices with fine pointer (mouse wheel)
    // On mobile / touch devices, native touch scrolling provides 100% reliable input focus, native virtual keyboard, and zero lag
    const isTouchDevice =
      typeof window !== 'undefined' &&
      ('ontouchstart' in window || navigator.maxTouchPoints > 0 || window.innerWidth < 1024)

    if (isTouchDevice) {
      return
    }

    const isBotpressElement = (node: EventTarget | null): boolean => {
      if (!node) return false
      if (node instanceof Element) {
        if (
          node.nodeName === 'IFRAME' ||
          node.hasAttribute('data-lenis-prevent') ||
          node.classList.contains('bpWebchat') ||
          node.classList.contains('bpContainer') ||
          node.classList.contains('bpFab') ||
          /^(bp|botpress)/i.test(node.id) ||
          /(bpwebchat|bpcontainer|bpmodal|bpfab|botpress)/i.test(node.className?.toString?.() || '') ||
          Boolean(node.closest?.('[data-lenis-prevent]')) ||
          Boolean(node.closest?.('.bpWebchat')) ||
          Boolean(node.closest?.('.bpContainer')) ||
          Boolean(node.closest?.('[id*="bp" i]')) ||
          Boolean(node.closest?.('[id*="botpress" i]')) ||
          Boolean(node.closest?.('[class*="bp" i]')) ||
          Boolean(node.closest?.('iframe'))
        ) {
          return true
        }

        // Traverse outside Shadow DOM if event target was encapsulated
        const rootNode = node.getRootNode?.()
        if (rootNode instanceof ShadowRoot && rootNode.host) {
          return isBotpressElement(rootNode.host)
        }
      }
      return false
    }

    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 0,
      syncTouch: false,
      prevent: (node) => {
        if (!node) return false

        // Allow scrolling inside Botpress chatbot, iframes, and marked containers
        if (isBotpressElement(node)) {
          return true
        }

        // Only prevent page scroll if scrolling inside an overflowing textarea
        if (node.nodeName === 'TEXTAREA') {
          const el = node as HTMLTextAreaElement
          return el.scrollHeight > el.clientHeight
        }

        return false
      },
    })

    // Expose lenis instance to window for programmatic scrolling
    ;(window as any).lenis = lenis
    window.dispatchEvent(new CustomEvent('lenis:ready', { detail: lenis }))

    // Automatically tag Botpress elements with data-lenis-prevent attributes
    const markBotpressElements = () => {
      const selectors = [
        '.bpWebchat',
        '.bpContainer',
        '.bpFab',
        '[class*="bpWebchat"]',
        '[class*="bpContainer"]',
        '[class*="bp" i]',
        '[id*="bp" i]',
        '[id*="botpress" i]',
        'iframe',
      ]
      selectors.forEach((sel) => {
        try {
          document.querySelectorAll(sel).forEach((el) => {
            if (!el.hasAttribute('data-lenis-prevent')) {
              el.setAttribute('data-lenis-prevent', 'true')
              el.setAttribute('data-lenis-prevent-wheel', 'true')
              el.setAttribute('data-lenis-prevent-touch', 'true')
            }
          })
        } catch (err) {}
      })
    }

    markBotpressElements()
    const observer = new MutationObserver(markBotpressElements)
    observer.observe(document.body, { childList: true, subtree: true })

    // Stop wheel propagation when hovering over Botpress elements so page doesn't scroll
    const onWheelCapture = (e: WheelEvent) => {
      const path = typeof e.composedPath === 'function' ? e.composedPath() : [e.target]
      const isInsideChat = path.some((el) => isBotpressElement(el))
      if (isInsideChat) {
        e.stopPropagation()
      }
    }
    window.addEventListener('wheel', onWheelCapture, { capture: true, passive: false })

    function raf(time: number) {
      lenis.raf(time)
      requestAnimationFrame(raf)
    }

    const rafId = requestAnimationFrame(raf)

    return () => {
      cancelAnimationFrame(rafId)
      observer.disconnect()
      window.removeEventListener('wheel', onWheelCapture, { capture: true })
      lenis.destroy()
      delete (window as any).lenis
    }
  }, [])

  return <>{children}</>
}
