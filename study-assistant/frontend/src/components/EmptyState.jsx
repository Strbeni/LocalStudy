/**
 * components/EmptyState.jsx
 *
 * Shown in the chat area when no document is selected or uploaded yet.
 * Provides a welcoming, instructive message with an SVG illustration.
 */

import React from 'react'

// Inline SVG of an open book with a sparkle — no external image dependency
function BookIllustration() {
  return (
    <svg
      width="120"
      height="100"
      viewBox="0 0 120 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="mx-auto"
    >
      {/* Book pages - left */}
      <path
        d="M20 20 Q20 15 25 15 L58 15 L58 78 Q40 72 25 78 Q20 78 20 73 Z"
        fill="#fef3c7"
        stroke="#f59e0b"
        strokeWidth="1.5"
      />
      {/* Book pages - right */}
      <path
        d="M100 20 Q100 15 95 15 L62 15 L62 78 Q80 72 95 78 Q100 78 100 73 Z"
        fill="#fffbeb"
        stroke="#f59e0b"
        strokeWidth="1.5"
      />
      {/* Book spine */}
      <rect x="57" y="14" width="6" height="65" rx="1" fill="#d97706" />
      {/* Text lines on left page */}
      <line x1="30" y1="28" x2="54" y2="28" stroke="#fcd34d" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="30" y1="36" x2="54" y2="36" stroke="#fcd34d" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="30" y1="44" x2="54" y2="44" stroke="#fcd34d" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="30" y1="52" x2="46" y2="52" stroke="#fcd34d" strokeWidth="1.5" strokeLinecap="round" />
      {/* Text lines on right page */}
      <line x1="66" y1="28" x2="90" y2="28" stroke="#fcd34d" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="66" y1="36" x2="90" y2="36" stroke="#fcd34d" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="66" y1="44" x2="90" y2="44" stroke="#fcd34d" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="66" y1="52" x2="82" y2="52" stroke="#fcd34d" strokeWidth="1.5" strokeLinecap="round" />
      {/* Sparkle star */}
      <g transform="translate(92, 8)">
        <path d="M8 0 L9.5 6 L16 8 L9.5 10 L8 16 L6.5 10 L0 8 L6.5 6 Z" fill="#f59e0b" />
      </g>
      {/* Small sparkles */}
      <circle cx="18" cy="12" r="2" fill="#fbbf24" opacity="0.6" />
      <circle cx="108" cy="30" r="1.5" fill="#fbbf24" opacity="0.5" />
    </svg>
  )
}

export default function EmptyState() {
  return (
    <div className="
      flex flex-col items-center justify-center
      h-full text-center px-8 py-12
      animate-fade-in
    ">
      <div className="mb-6 opacity-90">
        <BookIllustration />
      </div>

      <h2 className="font-lora text-2xl font-semibold text-ink mb-3">
        Upload a PDF to get started
      </h2>

      <p className="font-sans text-ink-muted text-sm leading-relaxed max-w-xs mb-8">
        Ask questions about your study material, get instant summaries,
        and practice with AI-generated MCQs — all powered by local AI.
      </p>

      {/* Feature pills */}
      <div className="flex flex-wrap justify-center gap-2">
        {[
          { icon: '💬', label: 'Ask questions' },
          { icon: '✨', label: 'Summarize' },
          { icon: '🎯', label: 'Generate MCQs' },
        ].map(({ icon, label }) => (
          <span
            key={label}
            className="
              inline-flex items-center gap-1.5 px-3 py-1.5
              bg-amber-50 border border-amber-200
              text-amber-700 text-xs font-medium font-sans
              rounded-full
            "
          >
            <span>{icon}</span>
            {label}
          </span>
        ))}
      </div>

      {/* Animated arrow pointing toward upload zone */}
      <div className="mt-8 flex flex-col items-center gap-1 text-ink-muted">
        <span className="text-xs font-sans">Upload a PDF above to begin</span>
        <svg
          className="w-4 h-4 animate-bounce"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </div>
    </div>
  )
}
