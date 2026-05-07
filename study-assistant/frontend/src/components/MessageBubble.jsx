/**
 * components/MessageBubble.jsx
 *
 * Renders a single chat message — either from the user or the AI assistant.
 *
 * User messages:  right-aligned, amber gradient background
 * Assistant messages: left-aligned, white glass card with markdown rendering
 *
 * Uses react-markdown + remark-gfm for rich formatting in AI responses
 * (tables, bold, code blocks, lists, etc.)
 */

import React from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

function formatTime(isoString) {
  if (!isoString) return ''
  const date = new Date(isoString)
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

export default function MessageBubble({ message }) {
  const { role, content, timestamp } = message
  const isUser = role === 'user'

  if (isUser) {
    return (
      <div className="flex justify-end items-end gap-2 animate-slide-up">
        <div className="flex flex-col items-end max-w-[75%]">
          <div className="
            px-4 py-3 rounded-2xl rounded-br-sm
            bg-gradient-to-br from-amber-400 to-amber-500
            text-white shadow-amber
            text-sm font-sans leading-relaxed
          ">
            {content}
          </div>
          <span className="text-xs text-ink-muted mt-1 mr-1 font-sans">
            {formatTime(timestamp)}
          </span>
        </div>
        {/* User avatar */}
        <div className="
          flex-shrink-0 w-8 h-8 rounded-full
          bg-ink flex items-center justify-center
          text-sm text-white font-semibold
          shadow-sm
        ">
          U
        </div>
      </div>
    )
  }

  // Assistant message
  return (
    <div className="flex items-start gap-3 animate-slide-up">
      {/* AI avatar */}
      <div className="
        flex-shrink-0 w-8 h-8 rounded-full
        bg-gradient-to-br from-amber-400 to-amber-600
        flex items-center justify-center
        text-sm shadow-amber
      ">
        🤖
      </div>

      <div className="flex flex-col max-w-[80%]">
        <div className="
          bg-white/90 backdrop-blur-sm
          border border-parchment-200
          rounded-2xl rounded-tl-sm
          px-4 py-3
          shadow-glass
          text-sm font-sans text-ink leading-relaxed
        ">
          {/* react-markdown renders markdown from the AI response */}
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            className="prose prose-sm max-w-none
              prose-headings:font-lora prose-headings:text-ink
              prose-p:text-ink prose-p:leading-relaxed
              prose-strong:text-ink
              prose-code:bg-parchment-100 prose-code:px-1 prose-code:rounded prose-code:text-amber-700
              prose-pre:bg-parchment-100 prose-pre:text-ink prose-pre:rounded-xl
              prose-ul:text-ink prose-ol:text-ink
              prose-blockquote:border-amber-400 prose-blockquote:text-ink-muted
            "
          >
            {content}
          </ReactMarkdown>
        </div>
        <span className="text-xs text-ink-muted mt-1 ml-1 font-sans">
          AI · {formatTime(timestamp)}
        </span>
      </div>
    </div>
  )
}
