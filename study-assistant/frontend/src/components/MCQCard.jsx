/**
 * components/MCQCard.jsx
 *
 * Renders a single multiple-choice question.
 *
 * States:
 *   unanswered  — all option buttons neutral
 *   answered    — selected option highlighted, correct answer revealed in green
 *
 * The reveal animation gives immediate feedback without overwhelming the user.
 */

import React, { useState } from 'react'

export default function MCQCard({ mcq, index }) {
  const { question, options, answer } = mcq
  const [selected, setSelected] = useState(null) // null | 'A' | 'B' | 'C' | 'D'

  const handleSelect = (letter) => {
    if (selected !== null) return // Don't allow changing answer after selection
    setSelected(letter)
  }

  const getOptionStyle = (letter) => {
    if (selected === null) {
      // Unanswered: neutral with hover
      return 'bg-parchment-50 border-parchment-200 text-ink hover:border-amber-400 hover:bg-amber-50 cursor-pointer'
    }
    if (letter === answer) {
      // Correct answer: always show green after answering
      return 'bg-green-50 border-green-400 text-green-800 cursor-default'
    }
    if (letter === selected && letter !== answer) {
      // Wrong selection: show red
      return 'bg-red-50 border-red-300 text-red-700 cursor-default'
    }
    // Other options: muted out
    return 'bg-parchment-50 border-parchment-100 text-ink-muted cursor-default opacity-50'
  }

  const getOptionIcon = (letter) => {
    if (selected === null) return null
    if (letter === answer) return '✓'
    if (letter === selected) return '✗'
    return null
  }

  return (
    <div className="
      bg-white/90 backdrop-blur-sm
      border border-parchment-200
      rounded-2xl p-5
      shadow-glass
      animate-slide-up
    ">
      {/* Question header */}
      <div className="flex items-start gap-3 mb-4">
        <span className="
          flex-shrink-0 w-7 h-7 rounded-lg
          bg-amber-100 text-amber-700
          flex items-center justify-center
          text-xs font-bold font-sans
        ">
          {index + 1}
        </span>
        <p className="text-sm font-medium text-ink font-sans leading-relaxed">
          {question}
        </p>
      </div>

      {/* Options */}
      <div className="space-y-2">
        {Object.entries(options).map(([letter, text]) => (
          <button
            key={letter}
            onClick={() => handleSelect(letter)}
            disabled={selected !== null}
            className={`
              w-full flex items-center gap-3 px-4 py-2.5
              border rounded-xl text-left
              text-sm font-sans
              transition-all duration-200
              ${getOptionStyle(letter)}
            `}
            aria-label={`Option ${letter}: ${text}`}
          >
            {/* Letter badge */}
            <span className={`
              flex-shrink-0 w-6 h-6 rounded-md
              flex items-center justify-center
              text-xs font-bold
              ${selected === null
                ? 'bg-parchment-200 text-ink-muted'
                : letter === answer
                ? 'bg-green-200 text-green-700'
                : letter === selected
                ? 'bg-red-200 text-red-600'
                : 'bg-parchment-100 text-ink-muted'
              }
            `}>
              {letter}
            </span>

            <span className="flex-1">{text}</span>

            {/* Result icon */}
            {getOptionIcon(letter) && (
              <span className={`
                flex-shrink-0 font-bold text-base
                ${letter === answer ? 'text-green-600' : 'text-red-500'}
                animate-fade-in
              `}>
                {getOptionIcon(letter)}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Feedback message after answering */}
      {selected !== null && (
        <div className={`
          mt-3 text-xs font-sans px-3 py-2 rounded-lg
          animate-fade-in
          ${selected === answer
            ? 'bg-green-50 text-green-700 border border-green-200'
            : 'bg-red-50 text-red-600 border border-red-200'
          }
        `}>
          {selected === answer
            ? '🎉 Correct! Well done.'
            : `❌ Incorrect. The correct answer is ${answer}: ${options[answer]}`
          }
        </div>
      )}
    </div>
  )
}
