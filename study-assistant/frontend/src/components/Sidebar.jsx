/**
 * components/Sidebar.jsx
 *
 * Left sidebar showing the list of uploaded documents and app branding.
 * Clicking a document sets it as the active document (clears chat).
 */

import React from 'react'
import useAppStore from '../store/useAppStore'

export default function Sidebar() {
  const { documents, activeDocumentId, setActiveDocument } = useAppStore()

  /**
   * Truncate a filename to maxLen characters, adding ellipsis if needed.
   * We strip the .pdf extension for a cleaner display.
   */
  const formatFilename = (filename, maxLen = 22) => {
    const name = filename.replace(/\.pdf$/i, '')
    if (name.length <= maxLen) return name
    return name.substring(0, maxLen - 1) + '…'
  }

  return (
    <aside className="
      flex flex-col h-full
      w-60 min-w-[240px] max-w-[240px]
      bg-white/80 backdrop-blur-sm
      border-r border-parchment-200
      shadow-glass
    ">
      {/* ── Header ── */}
      <div className="px-5 py-6 border-b border-parchment-200">
        <div className="flex items-center gap-2.5 mb-1">
          <span className="text-2xl" role="img" aria-label="books">📚</span>
          <h1 className="font-lora font-semibold text-ink text-lg leading-tight">
            Study Assistant
          </h1>
        </div>
        <p className="text-xs text-ink-muted font-sans ml-9">
          AI-powered learning
        </p>
      </div>

      {/* ── Document List ── */}
      <div className="flex-1 overflow-y-auto px-3 py-4">
        <p className="text-xs font-semibold text-ink-muted uppercase tracking-wider px-2 mb-3 font-sans">
          Your Documents
        </p>

        {documents.length === 0 ? (
          <div className="px-2 py-6 text-center">
            <p className="text-xs text-ink-muted font-sans leading-relaxed">
              No documents yet.<br />Upload a PDF to get started.
            </p>
          </div>
        ) : (
          <ul className="space-y-1" role="listbox" aria-label="Uploaded documents">
            {documents.map((doc) => {
              const isActive = doc.id === activeDocumentId
              return (
                <li key={doc.id}>
                  <button
                    role="option"
                    aria-selected={isActive}
                    onClick={() => setActiveDocument(doc.id)}
                    className={`
                      w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl
                      text-left transition-all duration-200 group
                      ${isActive
                        ? 'bg-amber-50 border-l-[3px] border-amber-500 text-ink font-medium pl-[9px]'
                        : 'text-ink-muted hover:bg-parchment-100 hover:text-ink border-l-[3px] border-transparent'
                      }
                    `}
                  >
                    <span
                      className={`text-base flex-shrink-0 transition-transform duration-200 ${isActive ? 'scale-110' : 'group-hover:scale-105'}`}
                      role="img"
                      aria-label="document"
                    >
                      📄
                    </span>
                    <span className="text-sm font-sans truncate">
                      {formatFilename(doc.filename)}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </div>

      {/* ── Footer ── */}
      <div className="px-5 py-4 border-t border-parchment-200">
        <p className="text-xs text-ink-muted font-sans text-center">
          Powered by{' '}
          <span className="font-medium text-amber-600">Ollama</span>
          {' '}+{' '}
          <span className="font-medium text-amber-600">pgvector</span>
        </p>
        <p className="text-xs text-ink-muted/60 font-sans text-center mt-0.5">
          v1.0.0 · Local AI
        </p>
      </div>
    </aside>
  )
}
