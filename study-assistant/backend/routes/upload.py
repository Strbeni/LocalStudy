"""
routes/upload.py

POST /api/upload — Full PDF ingestion pipeline:
  1. Receive multipart file upload
  2. Save PDF to disk
  3. Extract text with PyMuPDF
  4. Chunk text into 800-char segments
  5. Embed each chunk via Ollama
  6. Persist Document + Chunks to PostgreSQL in one transaction
"""

import os
import shutil
from pathlib import Path
from fastapi import APIRouter, UploadFile, File, Depends, HTTPException
from sqlalchemy.orm import Session

from database.connection import get_db
from database.models import Document, Chunk
from services.pdf_service import extract_text_from_pdf
from services.chunking_service import chunk_text
from services.embedding_service import get_embedding

router = APIRouter()

# Directory for storing uploaded PDFs (relative to backend root)
UPLOAD_DIR = Path(os.getenv("UPLOAD_DIR", "uploads"))
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)


@router.post("/upload")
async def upload_pdf(
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    """
    Handle PDF upload and run the complete ingestion pipeline.

    The entire operation (DB writes + file save) is treated as a transaction —
    if embedding or DB insertion fails, we clean up the saved file.

    Returns:
        {document_id, filename, chunk_count}
    """
    # Validate that the uploaded file is a PDF
    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are accepted.")

    if file.content_type and file.content_type not in ("application/pdf", "application/octet-stream"):
        raise HTTPException(status_code=400, detail=f"Invalid content type: {file.content_type}")

    # Save the uploaded file to disk
    # Use the original filename; in production you'd sanitize or UUID-ify this
    save_path = UPLOAD_DIR / file.filename
    try:
        with open(save_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to save file: {str(e)}")

    try:
        # Step 1: Extract all text from the PDF
        full_text = extract_text_from_pdf(str(save_path))

        # Step 2: Split text into overlapping chunks
        chunks = chunk_text(full_text)

        if not chunks:
            raise HTTPException(status_code=400, detail="No text chunks could be extracted from this PDF.")

        # Step 3: Create the Document record in the DB
        document = Document(
            filename=file.filename,
            original_path=str(save_path)
        )
        db.add(document)
        db.flush()  # Flush to get the auto-generated document.id without full commit

        # Step 4: Embed each chunk and create Chunk records
        # This is the slow part — each chunk requires an Ollama API call
        chunk_records = []
        for chunk_data in chunks:
            embedding_vector = await get_embedding(chunk_data["text"])

            chunk_record = Chunk(
                document_id=document.id,
                chunk_text=chunk_data["text"],
                embedding=embedding_vector,  # pgvector stores this as a vector type
                chunk_index=chunk_data["chunk_index"]
            )
            chunk_records.append(chunk_record)

        # Step 5: Bulk add all chunks and commit the transaction
        db.add_all(chunk_records)
        db.commit()
        db.refresh(document)

    except HTTPException:
        # Clean up saved file if pipeline fails
        if save_path.exists():
            save_path.unlink()
        db.rollback()
        raise
    except Exception as e:
        if save_path.exists():
            save_path.unlink()
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Ingestion pipeline failed: {str(e)}")

    return {
        "document_id": document.id,
        "filename": document.filename,
        "chunk_count": len(chunk_records)
    }
