/**
 * components/LoadingDots.jsx
 *
 * Animated typing indicator shown in an assistant-style bubble
 * while the AI is generating a response.
 *
 * Three dots animate with staggered delays to create a "breathing" pulsing effect.
 * The animation is defined in tailwind.config.js as 'pulse-dot'.
 */

import React from 'react'

export default function LoadingDots() {
  return (
    <div className="flex items-start gap-3 animate-fade-in">
      {/* Assistant avatar */}
      <div className="
        flex-shrink-0 w-8 h-8 rounded-full
        bg-gradient-to-br from-amber-400 to-amber-600
        flex items-center justify-center
        shadow-amber text-sm
      ">
        🤖
      </div>

      {/* Dots bubble */}
      <div className="
        bg-white/90 backdrop-blur-sm
        border border-parchment-200
        rounded-2xl rounded-tl-sm
        px-4 py-3.5
        shadow-glass
        flex items-center gap-1.5
      ">
        {[0, 150, 300].map((delay, i) => (
          <span
            key={i}
            className="
              block w-2 h-2 rounded-full bg-amber-400
              animate-pulse-dot
            "
            style={{ animationDelay: `${delay}ms` }}
            aria-hidden="true"
          />
        ))}
        <span className="sr-only">AI is thinking…</span>
      </div>
    </div>
  )
}
