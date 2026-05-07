/**
 * components/ActionBar.jsx
 *
 * Toolbar with "Summarize" and "Generate MCQs" buttons.
 * Both are disabled when no document is selected.
 * Each shows an inline spinner while processing.
 * Summary is shown in a modal overlay.
 */

import React, { useState } from 'react'
import { getSummary, getMCQs } from '../api/client'
import useAppStore from '../store/useAppStore'

// ── Summary Modal ──────────────────────────────────────────────────────────────
function SummaryModal({ summary, onClose }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Document Summary"
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-ink/30 backdrop-blur-sm animate-fade-in" />

      {/* Modal card */}
      <div
        className="
          relative z-10 w-full max-w-2xl max-h-[80vh]
          bg-white/95 backdrop-blur-md
          rounded-3xl shadow-glass-hover
          border border-parchment-200
          overflow-hidden animate-slide-up
        "
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-parchment-200">
          <div className="flex items-center gap-2">
            <span className="text-xl">✨</span>
            <h2 className="font-lora text-lg font-semibold text-ink">Document Summary</h2>
          </div>
          <button
            onClick={onClose}
            className="
              w-8 h-8 rounded-xl flex items-center justify-center
              text-ink-muted hover:bg-parchment-100 hover:text-ink
              transition-colors duration-150
            "
            aria-label="Close summary"
          >
            ✕
          </button>
        </div>

        {/* Summary content */}
        <div className="px-6 py-5 overflow-y-auto max-h-[60vh]">
          <div className="prose prose-sm max-w-none
            prose-headings:font-lora prose-headings:text-ink
            prose-p:text-ink prose-ul:text-ink prose-li:text-ink
            prose-strong:text-ink
          ">
            {summary.split('\n').map((line, i) => (
              <p key={i} className="text-sm font-sans text-ink leading-relaxed mb-1">
                {line}
              </p>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

// ── ActionBar ──────────────────────────────────────────────────────────────────
export default function ActionBar() {
  const { activeDocumentId, isLoading, setLoading, setSummary, setMCQs, summary, setError } = useAppStore()

  const [isSummarizing, setIsSummarizing] = useState(false)
  const [isGeneratingMCQs, setIsGeneratingMCQs] = useState(false)
  const [showSummaryModal, setShowSummaryModal] = useState(false)
  const [localSummary, setLocalSummary] = useState(null)

  const isDisabled = !activeDocumentId || isLoading

  const handleSummarize = async () => {
    if (isDisabled || isSummarizing) return

    setIsSummarizing(true)
    setError(null)

    try {
      const result = await getSummary(activeDocumentId)
      setLocalSummary(result.summary)
      setSummary(result.summary)
      setShowSummaryModal(true)
    } catch (err) {
      setError(err.userMessage || 'Failed to generate summary.')
    } finally {
      setIsSummarizing(false)
    }
  }

  const handleGenerateMCQs = async () => {
    if (isDisabled || isGeneratingMCQs) return

    setIsGeneratingMCQs(true)
    setLoading(true)
    setError(null)

    try {
      const result = await getMCQs(activeDocumentId)
      setMCQs(result.mcqs || [])
    } catch (err) {
      setError(err.userMessage || 'Failed to generate MCQs.')
    } finally {
      setIsGeneratingMCQs(false)
      setLoading(false)
    }
  }

  return (
    <>
      <div className="flex items-center gap-2 px-4 py-2 border-t border-parchment-200 bg-white/60">
        {/* Summarize button */}
        <button
          id="summarize-btn"
          onClick={handleSummarize}
          disabled={isDisabled || isSummarizing}
          aria-label="Summarize document"
          className={`
            flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium font-sans
            transition-all duration-200
            ${isDisabled || isSummarizing
              ? 'bg-parchment-100 text-ink-muted cursor-not-allowed'
              : 'bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100 hover:border-amber-300 hover:shadow-amber active:scale-95'
            }
          `}
        >
          {isSummarizing ? (
            <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          ) : (
            <span aria-hidden="true">✨</span>
          )}
          {isSummarizing ? 'Summarizing…' : 'Summarize'}
        </button>

        {/* Generate MCQs button */}
        <button
          id="generate-mcqs-btn"
          onClick={handleGenerateMCQs}
          disabled={isDisabled || isGeneratingMCQs}
          aria-label="Generate practice MCQs"
          className={`
            flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium font-sans
            transition-all duration-200
            ${isDisabled || isGeneratingMCQs
              ? 'bg-parchment-100 text-ink-muted cursor-not-allowed'
              : 'bg-ink/5 text-ink border border-parchment-200 hover:bg-ink/10 hover:border-ink/20 active:scale-95'
            }
          `}
        >
          {isGeneratingMCQs ? (
            <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          ) : (
            <span aria-hidden="true">🎯</span>
          )}
          {isGeneratingMCQs ? 'Generating…' : 'Generate MCQs'}
        </button>

        {/* Status hint */}
        {!activeDocumentId && (
          <span className="text-xs text-ink-muted font-sans ml-auto">
            Select a document to enable
          </span>
        )}
      </div>

      {/* Summary modal */}
      {showSummaryModal && localSummary && (
        <SummaryModal
          summary={localSummary}
          onClose={() => setShowSummaryModal(false)}
        />
      )}
    </>
  )
}
