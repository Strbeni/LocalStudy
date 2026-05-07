"""
services/pdf_service.py

Handles PDF text extraction using PyMuPDF (imported as `fitz`).

PyMuPDF is chosen over pdfplumber or pypdf for its speed, accuracy with
complex layouts, and robust handling of multi-column PDFs.
"""

import fitz  # PyMuPDF — installed as `pymupdf`
from fastapi import HTTPException


def extract_text_from_pdf(file_path: str) -> str:
    """
    Open a PDF from disk and extract all text content.

    Iterates page by page, extracting text blocks and joining them with
    newlines to preserve paragraph structure.

    Args:
        file_path: Absolute or relative path to the saved PDF file.

    Returns:
        A single string containing all extracted text from the PDF.

    Raises:
        HTTPException 400: If the PDF is encrypted, empty, or unreadable.
    """
    try:
        doc = fitz.open(file_path)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Could not open PDF: {str(e)}")

    # Handle password-protected PDFs — we don't support them in this MVP
    if doc.is_encrypted:
        doc.close()
        raise HTTPException(
            status_code=400,
            detail="This PDF is password-protected. Please provide an unencrypted file."
        )

    if doc.page_count == 0:
        doc.close()
        raise HTTPException(status_code=400, detail="The PDF contains no pages.")

    full_text_parts = []

    for page_num in range(doc.page_count):
        page = doc[page_num]
        # get_text("text") extracts plain text; "blocks" mode preserves layout
        page_text = page.get_text("text")
        if page_text.strip():  # Skip blank pages
            full_text_parts.append(page_text)

    doc.close()

    full_text = "\n\n".join(full_text_parts)

    if not full_text.strip():
        raise HTTPException(
            status_code=400,
            detail="No readable text found in the PDF. It may be a scanned image PDF."
        )

    return full_text
