/**
 * components/UploadZone.jsx
 *
 * Drag-and-drop PDF upload component.
 *
 * States:
 *   idle       — default dashed border
 *   dragging   — amber highlight when a file is dragged over
 *   uploading  — shows progress spinner
 *   error      — shows error message with retry
 */

import React, { useState, useRef, useCallback } from 'react'
import { uploadPDF } from '../api/client'
import useAppStore from '../store/useAppStore'

export default function UploadZone() {
  const { addDocument, setActiveDocument, setError } = useAppStore()

  const [isDragging, setIsDragging] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadStatus, setUploadStatus] = useState(null) // null | 'success' | 'error'
  const [errorMessage, setErrorMessage] = useState('')
  const [uploadedFileName, setUploadedFileName] = useState('')

  const fileInputRef = useRef(null)

  const handleFile = useCallback(async (file) => {
    if (!file) return

    // Validate file type in the browser before sending
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      setErrorMessage('Only PDF files are supported.')
      setUploadStatus('error')
      return
    }

    // 50MB size limit (arbitrary but reasonable for a local MVP)
    if (file.size > 50 * 1024 * 1024) {
      setErrorMessage('File too large. Maximum size is 50MB.')
      setUploadStatus('error')
      return
    }

    setIsUploading(true)
    setUploadStatus(null)
    setErrorMessage('')
    setUploadedFileName(file.name)

    try {
      const result = await uploadPDF(file)

      // Add to global store and make it the active document
      addDocument({ id: result.document_id, filename: result.filename })
      setActiveDocument(result.document_id)
      setUploadStatus('success')

      // Reset success state after 3 seconds
      setTimeout(() => {
        setUploadStatus(null)
        setUploadedFileName('')
      }, 3000)
    } catch (err) {
      const msg = err.userMessage || 'Upload failed. Check that the backend is running.'
      setErrorMessage(msg)
      setUploadStatus('error')
      setError(msg)
    } finally {
      setIsUploading(false)
    }
  }, [addDocument, setActiveDocument, setError])

  // ── Drag event handlers ──
  const handleDragOver = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(true)
  }

  const handleDragLeave = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)

    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }

  const handleFileInputChange = (e) => {
    const file = e.target.files[0]
    if (file) handleFile(file)
    // Reset input value so the same file can be re-uploaded
    e.target.value = ''
  }

  const handleClick = () => {
    if (!isUploading) fileInputRef.current?.click()
  }

  return (
    <div className="px-4 pt-4 pb-2">
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,application/pdf"
        className="hidden"
        onChange={handleFileInputChange}
        id="pdf-file-input"
        aria-label="Upload PDF file"
      />

      <div
        onClick={handleClick}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        role="button"
        tabIndex={0}
        aria-label="Drop PDF here or click to browse"
        onKeyDown={(e) => e.key === 'Enter' && handleClick()}
        className={`
          relative flex flex-col items-center justify-center
          border-2 border-dashed rounded-2xl
          px-4 py-5 cursor-pointer
          transition-all duration-200 ease-out
          ${isUploading ? 'cursor-not-allowed opacity-70' : ''}
          ${isDragging
            ? 'border-amber-400 bg-amber-50 scale-[1.01] shadow-amber'
            : uploadStatus === 'success'
            ? 'border-green-400 bg-green-50'
            : uploadStatus === 'error'
            ? 'border-red-300 bg-red-50'
            : 'border-parchment-200 bg-white/60 hover:border-amber-300 hover:bg-amber-50/40 hover:shadow-glass'
          }
        `}
      >
        {isUploading ? (
          /* Uploading state */
          <div className="flex items-center gap-3 text-ink-muted">
            <svg className="animate-spin h-5 w-5 text-amber-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            <div>
              <p className="text-sm font-medium text-ink font-sans">Processing PDF…</p>
              <p className="text-xs text-ink-muted font-sans">Extracting text and generating embeddings</p>
            </div>
          </div>
        ) : uploadStatus === 'success' ? (
          /* Success state */
          <div className="flex items-center gap-2 text-green-700 animate-fade-in">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            <div>
              <p className="text-sm font-medium font-sans">Uploaded successfully!</p>
              <p className="text-xs opacity-70 font-sans truncate max-w-[200px]">{uploadedFileName}</p>
            </div>
          </div>
        ) : uploadStatus === 'error' ? (
          /* Error state */
          <div className="text-center animate-fade-in">
            <p className="text-sm font-medium text-red-600 font-sans mb-1">⚠ Upload failed</p>
            <p className="text-xs text-red-500 font-sans mb-2">{errorMessage}</p>
            <button
              onClick={(e) => { e.stopPropagation(); setUploadStatus(null) }}
              className="text-xs text-amber-600 underline font-sans hover:text-amber-700"
            >
              Try again
            </button>
          </div>
        ) : (
          /* Default / drag-over state */
          <div className="text-center">
            <div className={`text-2xl mb-2 transition-transform duration-200 ${isDragging ? 'scale-125' : ''}`}>
              {isDragging ? '📂' : '📎'}
            </div>
            <p className="text-sm font-medium text-ink font-sans mb-0.5">
              {isDragging ? 'Release to upload' : 'Drop your PDF here'}
            </p>
            <p className="text-xs text-ink-muted font-sans">
              or <span className="text-amber-600 font-medium">click to browse</span>
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
