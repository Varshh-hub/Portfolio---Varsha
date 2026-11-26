'use client'

import React from 'react'

interface PageLoaderProps {
  fadeOut: boolean
}

export function PageLoader({ fadeOut }: PageLoaderProps) {
  const letters = [
    { id: 'v', path: 'M 24,20 L 50,80 L 76,20', delay: '0s' },
    { id: 'a1', path: 'M 24,82 L 50,20 L 76,82 M 36,56 L 64,56', delay: '0.15s' },
    { id: 'r', path: 'M 26,82 L 26,18 L 54,18 C 74,18 74,48 54,48 L 26,48 M 50,48 L 74,82', delay: '0.3s' },
    { id: 's', path: 'M 72,26 C 62,18 36,18 30,30 C 22,46 78,46 72,66 C 66,82 36,82 26,74', delay: '0.45s' },
    { id: 'h', path: 'M 26,18 L 26,82 M 26,50 L 74,50 M 74,18 L 74,82', delay: '0.6s' },
    { id: 'a2', path: 'M 24,82 L 50,20 L 76,82 M 36,56 L 64,56', delay: '0.75s' },
  ]

  return (
    <div
      className={`page-loader-overlay ${fadeOut ? 'fade-out' : ''}`}
      aria-hidden={fadeOut}
      role="status"
      aria-label="Loading portfolio"
    >
      <div className="loader-inner">
        <div className="varsha-loader">
          {/* Theme Blue Liquid Gradient Definition */}
          <svg height={0} width={0} viewBox="0 0 100 100" className="hidden-defs">
            <defs>
              <linearGradient gradientUnits="userSpaceOnUse" y2={0} x2={100} y1={100} x1={0} id="varsha-grad">
                <stop stopColor="#2563eb" offset="0%" />
                <stop stopColor="#0284c7" offset="50%" />
                <stop stopColor="#38bdf8" offset="100%" />
              </linearGradient>
            </defs>
          </svg>

          {/* Letter SVGs with continuous kinetic neon tracing */}
          {letters.map((l) => (
            <svg
              key={l.id}
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 100 100"
              className="loader-letter"
            >
              <path
                strokeLinejoin="round"
                strokeLinecap="round"
                strokeWidth={9}
                stroke="url(#varsha-grad)"
                d={l.path}
                className="letter-dash"
                style={{ animationDelay: l.delay }}
                pathLength={360}
              />
            </svg>
          ))}
        </div>
      </div>
    </div>
  )
}

export default PageLoader
