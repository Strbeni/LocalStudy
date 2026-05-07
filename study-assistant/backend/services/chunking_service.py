"""
services/chunking_service.py

Splits extracted text into overlapping chunks for RAG ingestion.

WHY 800 chars with 150 overlap?
  - 800 characters ≈ 120-160 words, which fits comfortably within the
    context window of small embedding models while capturing a complete
    thought or paragraph.
  - 150-character overlap ensures that sentences split across chunk
    boundaries are still represented in at least one complete chunk,
    preserving semantic continuity without excessive redundancy.
  - This balance avoids the two failure modes:
      1. Too-large chunks → embeddings become "blurry" (averaged over too much text)
      2. Too-small chunks → insufficient context for accurate retrieval
"""

from typing import List, Dict


def chunk_text(
    text: str,
    chunk_size: int = 800,
    overlap: int = 150
) -> List[Dict]:
    """
    Split `text` into overlapping character-based chunks.

    Args:
        text:       The full extracted text from a PDF.
        chunk_size: Maximum number of characters per chunk (default: 800).
        overlap:    Number of characters shared between consecutive chunks (default: 150).

    Returns:
        A list of dicts, each containing:
            - "text":        The chunk's text content (str)
            - "chunk_index": Its zero-based position in the sequence (int)

    Example:
        text = "ABCDEFGHIJ" (10 chars), chunk_size=5, overlap=2
        → [{"text": "ABCDE", "chunk_index": 0},
           {"text": "DEFGH", "chunk_index": 1},
           {"text": "GHIJ",  "chunk_index": 2}]
    """
    if not text or not text.strip():
        return []

    chunks = []
    start = 0
    chunk_index = 0

    while start < len(text):
        end = start + chunk_size
        chunk_text_content = text[start:end]

        # Only include non-trivial chunks (at least 50 chars to avoid single-sentence noise)
        if chunk_text_content.strip() and len(chunk_text_content.strip()) >= 50:
            chunks.append({
                "text": chunk_text_content.strip(),
                "chunk_index": chunk_index
            })
            chunk_index += 1

        # Move start forward by (chunk_size - overlap) to create the sliding window
        start += chunk_size - overlap

    return chunks
