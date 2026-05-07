/**
 * App.jsx
 *
 * Root layout component — three-column layout:
 *
 *   ┌─────────────┬─────────────────────────────────┬──────────────────┐
 *   │             │   Upload Zone (top)              │                  │
 *   │   Sidebar   │   Chat Window (center, grows)    │   MCQ Panel      │
 *   │   240px     │   Action Bar                     │   320px          │
 *   │             │   Chat Input (bottom)            │  (when MCQs      │
 *   │             │                                  │   present)       │
 *   └─────────────┴─────────────────────────────────┴──────────────────┘
 *
 * The MCQ panel slides in from the right when MCQs are generated.
 */

import React from 'react'
import Sidebar from './components/Sidebar'
import UploadZone from './components/UploadZone'
import ChatWindow from './components/ChatWindow'
import ChatInput from './components/ChatInput'
import ActionBar from './components/ActionBar'
import MCQCard from './components/MCQCard'
import useAppStore from './store/useAppStore'

function MCQPanel({ mcqs, onClose }) {
  return (
    <aside className="
      w-80 min-w-[320px] max-w-[320px]
      h-full flex flex-col
      border-l border-parchment-200
      bg-parchment-50/80 backdrop-blur-sm
      animate-slide-up
    ">
      {/* Panel header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-parchment-200 bg-white/70">
        <div className="flex items-center gap-2">
          <span className="text-lg" aria-hidden="true">🎯</span>
          <div>
            <h2 className="font-lora text-sm font-semibold text-ink">Practice MCQs</h2>
            <p className="text-xs text-ink-muted font-sans">{mcqs.length} questions</p>
          </div>
        </div>
        <button
          onClick={onClose}
          aria-label="Close MCQ panel"
          className="
            w-7 h-7 rounded-lg flex items-center justify-center
            text-ink-muted hover:bg-parchment-200 hover:text-ink
            transition-colors duration-150 text-sm
          "
        >
          ✕
        </button>
      </div>

      {/* MCQ list — scrollable */}
      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-3">
        {mcqs.map((mcq, i) => (
          <MCQCard key={i} mcq={mcq} index={i} />
        ))}
      </div>
    </aside>
  )
}

export default function App() {
  const { mcqs, setMCQs, error, clearError } = useAppStore()
  const hasMCQs = mcqs.length > 0

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-parchment-50 font-sans">

      {/* ── Left Sidebar ── */}
      <Sidebar />

      {/* ── Center Panel ── */}
      <main className="flex flex-col flex-1 min-w-0 overflow-hidden">

        {/* Upload zone sits at the top of the main area */}
        <UploadZone />

        {/* Error banner */}
        {error && (
          <div className="
            mx-4 mb-2 px-4 py-2.5
            bg-red-50 border border-red-200 rounded-xl
            flex items-center justify-between
            animate-fade-in
          ">
            <p className="text-xs text-red-600 font-sans">{error}</p>
            <button
              onClick={clearError}
              className="text-xs text-red-400 hover:text-red-600 ml-3 flex-shrink-0"
              aria-label="Dismiss error"
            >
              ✕
            </button>
          </div>
        )}

        {/* Scrollable chat messages */}
        <ChatWindow />

        {/* Action buttons (Summarize + MCQs) */}
        <ActionBar />

        {/* Chat input bar */}
        <ChatInput />
      </main>

      {/* ── Right MCQ Panel (conditional) ── */}
      {hasMCQs && (
        <MCQPanel
          mcqs={mcqs}
          onClose={() => setMCQs([])}
        />
      )}
    </div>
  )
}
