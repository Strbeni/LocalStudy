/**
 * components/ChatWindow.jsx
 *
 * Scrollable message thread that displays all chat messages.
 * Auto-scrolls to the bottom when new messages arrive.
 * Shows LoadingDots while AI is generating.
 * Shows EmptyState when no document is selected.
 */

import React, { useEffect, useRef } from 'react'
import useAppStore from '../store/useAppStore'
import MessageBubble from './MessageBubble'
import LoadingDots from './LoadingDots'
import EmptyState from './EmptyState'

export default function ChatWindow() {
  const { messages, isLoading, activeDocumentId } = useAppStore()
  const bottomRef = useRef(null)

  // Auto-scroll to the bottom whenever messages change or loading state changes
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isLoading])

  const showEmptyState = !activeDocumentId && messages.length === 0

  return (
    <div
      className="flex-1 overflow-y-auto px-4 py-4"
      role="log"
      aria-label="Chat messages"
      aria-live="polite"
    >
      {showEmptyState ? (
        <EmptyState />
      ) : messages.length === 0 && activeDocumentId ? (
        /* Document selected but no messages yet */
        <div className="flex flex-col items-center justify-center h-full text-center animate-fade-in">
          <div className="text-3xl mb-3">💬</div>
          <p className="font-lora text-lg font-medium text-ink mb-2">
            Ready to answer your questions
          </p>
          <p className="text-sm text-ink-muted font-sans">
            Ask anything about the selected document, or use the buttons below to summarize or generate MCQs.
          </p>
        </div>
      ) : (
        /* Message thread */
        <div className="space-y-4 max-w-3xl mx-auto">
          {messages.map((message) => (
            <MessageBubble key={message.id} message={message} />
          ))}

          {/* Loading indicator while AI generates response */}
          {isLoading && (
            <div className="max-w-3xl mx-auto">
              <LoadingDots />
            </div>
          )}

          {/* Invisible anchor for auto-scroll */}
          <div ref={bottomRef} />
        </div>
      )}
    </div>
  )
}
