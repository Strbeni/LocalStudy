/**
 * components/ChatInput.jsx
 *
 * Textarea input bar for typing and sending chat messages.
 *
 * Features:
 *   - Textarea grows up to 4 rows with content
 *   - Enter to send, Shift+Enter for newline
 *   - Disabled when isLoading or no document selected
 *   - Send button with amber hover state
 */

import React, { useState, useRef, useEffect } from 'react'
import { sendChat } from '../api/client'
import useAppStore from '../store/useAppStore'

export default function ChatInput() {
  const { activeDocumentId, isLoading, addMessage, setLoading, setError } = useAppStore()
  const [inputText, setInputText] = useState('')
  const textareaRef = useRef(null)

  const isDisabled = isLoading || !activeDocumentId
  const canSend = inputText.trim().length > 0 && !isDisabled

  // Auto-resize the textarea height based on content
  useEffect(() => {
    const textarea = textareaRef.current
    if (!textarea) return
    textarea.style.height = 'auto'
    // Cap at roughly 4 rows (line-height ≈ 24px, 4 rows ≈ 96px + padding)
    textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px'
  }, [inputText])

  const handleSend = async () => {
    if (!canSend) return

    const question = inputText.trim()
    setInputText('')

    // Add user message to the chat thread immediately
    addMessage('user', question)
    setLoading(true)
    setError(null)

    try {
      const result = await sendChat(question, activeDocumentId)
      addMessage('assistant', result.answer)
    } catch (err) {
      const errorMsg = err.userMessage || 'Failed to get a response. Is the backend running?'
      addMessage('assistant', `⚠️ ${errorMsg}`)
      setError(errorMsg)
    } finally {
      setLoading(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault() // Prevent newline on Enter
      handleSend()
    }
    // Shift+Enter naturally inserts a newline — no handling needed
  }

  return (
    <div className="px-4 pb-4">
      <div className={`
        flex items-end gap-2
        bg-white/90 backdrop-blur-sm
        border rounded-2xl px-3 py-2.5
        shadow-glass transition-all duration-200
        ${isDisabled
          ? 'border-parchment-200 opacity-60'
          : 'border-parchment-200 hover:border-amber-300 focus-within:border-amber-400 focus-within:shadow-amber'
        }
      `}>
        <textarea
          ref={textareaRef}
          id="chat-input"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isDisabled}
          placeholder={
            !activeDocumentId
              ? 'Upload a PDF to start chatting…'
              : isLoading
              ? 'AI is thinking…'
              : 'Ask a question about your document… (Enter to send)'
          }
          rows={1}
          className="
            flex-1 resize-none bg-transparent outline-none
            text-sm text-ink placeholder:text-ink-muted/60
            font-sans leading-6
            disabled:cursor-not-allowed
            scrollbar-none
          "
          style={{ maxHeight: '120px', overflowY: 'auto' }}
          aria-label="Chat message input"
          aria-multiline="true"
        />

        {/* Send button */}
        <button
          onClick={handleSend}
          disabled={!canSend}
          id="send-message-btn"
          aria-label="Send message"
          className={`
            flex-shrink-0 w-9 h-9 rounded-xl
            flex items-center justify-center
            transition-all duration-200
            ${canSend
              ? 'bg-amber-500 hover:bg-amber-600 text-white shadow-amber hover:scale-105 active:scale-95'
              : 'bg-parchment-200 text-ink-muted cursor-not-allowed'
            }
          `}
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
            />
          </svg>
        </button>
      </div>

      {/* Hint text */}
      <p className="text-xs text-ink-muted/50 font-sans text-center mt-1.5">
        Enter to send · Shift+Enter for newline
      </p>
    </div>
  )
}
