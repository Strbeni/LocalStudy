/**
 * store/useAppStore.js
 *
 * Zustand global state store for the Study Assistant.
 *
 * Zustand is chosen over Redux for its minimal boilerplate and direct mutation
 * style (using Immer-like set() calls). No actions, reducers, or dispatchers needed.
 *
 * State shape:
 *   documents       — list of uploaded {id, filename} objects
 *   activeDocumentId — currently selected document
 *   messages        — chat thread [{role, content, timestamp}]
 *   isLoading       — true while any AI operation is in progress
 *   mcqs            — array of parsed MCQ objects
 *   summary         — string summary of active document
 *   error           — latest error message to display
 */

import { create } from 'zustand'

const useAppStore = create((set, get) => ({
  // ─── State ────────────────────────────────────────────────────────────────

  /** List of successfully uploaded documents */
  documents: [],

  /** ID of the currently active/selected document */
  activeDocumentId: null,

  /** Chat message thread */
  messages: [],

  /** True while an AI operation is running (upload, chat, summary, MCQs) */
  isLoading: false,

  /** Parsed MCQ objects array */
  mcqs: [],

  /** Document summary text */
  summary: null,

  /** Latest error message (null when no error) */
  error: null,

  // ─── Actions ──────────────────────────────────────────────────────────────

  /**
   * Add a newly uploaded document to the list.
   * @param {{id: number, filename: string}} doc
   */
  addDocument: (doc) =>
    set((state) => ({
      documents: [
        // Avoid duplicates if the same file is re-uploaded
        ...state.documents.filter((d) => d.id !== doc.id),
        doc,
      ],
    })),

  /**
   * Switch the active document and clear the chat + MCQs for a fresh start.
   * @param {number|null} id
   */
  setActiveDocument: (id) =>
    set({
      activeDocumentId: id,
      messages: [],    // Clear chat when switching documents
      mcqs: [],        // Clear MCQs when switching documents
      summary: null,   // Clear summary when switching documents
      error: null,
    }),

  /**
   * Append a message to the chat thread.
   * @param {{'user'|'assistant'}} role
   * @param {string} content
   */
  addMessage: (role, content) =>
    set((state) => ({
      messages: [
        ...state.messages,
        {
          role,
          content,
          timestamp: new Date().toISOString(),
          id: Date.now(), // Unique key for React rendering
        },
      ],
    })),

  /** Set the loading state */
  setLoading: (loading) => set({ isLoading: loading }),

  /** Store parsed MCQ results */
  setMCQs: (mcqs) => set({ mcqs }),

  /** Store document summary */
  setSummary: (summary) => set({ summary }),

  /** Set an error message */
  setError: (error) => set({ error }),

  /** Clear the error message */
  clearError: () => set({ error: null }),

  /** Clear the chat thread (but keep the active document) */
  clearChat: () => set({ messages: [], mcqs: [], summary: null }),
}))

export default useAppStore
