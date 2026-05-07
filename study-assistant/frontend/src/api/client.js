/**
 * src/api/client.js
 *
 * Axios instance configured for the Study Assistant backend.
 * All API calls are defined here as named exports to keep components
 * free of raw HTTP logic.
 *
 * Base URL points to localhost:8000 (the FastAPI backend).
 * Vite's proxy config also routes /api/* there during development.
 */

import axios from 'axios'

const api = axios.create({
  baseURL: 'http://localhost:8000/api',
  timeout: 180000, // 3 minutes — generation can be slow on first load
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor — useful for adding auth headers later
api.interceptors.request.use(
  (config) => config,
  (error) => Promise.reject(error)
)

// Response interceptor — normalize error messages from the backend
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.detail ||
      error.response?.data?.error ||
      error.message ||
      'An unexpected error occurred'
    error.userMessage = message
    return Promise.reject(error)
  }
)

/**
 * Upload a PDF file to the backend.
 * Uses FormData for multipart upload.
 *
 * @param {File} file - The PDF File object from the browser's file input
 * @returns {Promise<{document_id: number, filename: string, chunk_count: number}>}
 */
export async function uploadPDF(file) {
  const formData = new FormData()
  formData.append('file', file)

  const response = await api.post('/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 300000, // 5 minutes — embedding all chunks takes time
  })
  return response.data
}

/**
 * Send a chat question about a specific document.
 *
 * @param {string} question - The user's question
 * @param {number} documentId - The document to query against
 * @returns {Promise<{answer: string, sources: string[]}>}
 */
export async function sendChat(question, documentId) {
  const response = await api.post('/chat', {
    question,
    document_id: documentId,
  })
  return response.data
}

/**
 * Request a summary of a document.
 *
 * @param {number} documentId - The document to summarize
 * @returns {Promise<{summary: string}>}
 */
export async function getSummary(documentId) {
  const response = await api.post('/summary', {
    document_id: documentId,
  })
  return response.data
}

/**
 * Generate MCQs for a document.
 *
 * @param {number} documentId - The document to generate questions for
 * @returns {Promise<{mcqs: Array<{question: string, options: {A,B,C,D}, answer: string}>}>}
 */
export async function getMCQs(documentId) {
  const response = await api.post('/mcq', {
    document_id: documentId,
  })
  return response.data
}

export default api
