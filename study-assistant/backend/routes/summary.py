"""
routes/summary.py

POST /api/summary — Generate a bullet-point summary of a document.

Unlike chat (which uses semantic retrieval), summary uses the first N chunks
in document order — this gives us the document's actual introduction and
main content rather than a potentially scattered random sample.
"""

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from database.connection import get_db
from rag.retriever import retrieve_all_chunks
from rag.prompt_builder import build_summary_prompt
from services.ollama_service import generate_text

router = APIRouter()


class SummaryRequest(BaseModel):
    document_id: int


@router.post("/summary")
async def summarize(
    request: SummaryRequest,
    db: Session = Depends(get_db)
):
    """
    Generate a concise, bullet-pointed summary of a document.

    Uses the first 20 chunks (in document order) to capture the main content.
    For very long documents, this covers the first ~16,000 characters.

    Returns:
        {summary: str}
    """
    # Fetch first 20 chunks in document order (not by semantic similarity)
    chunks = await retrieve_all_chunks(
        document_id=request.document_id,
        db=db,
        limit=20
    )

    if not chunks:
        raise HTTPException(
            status_code=404,
            detail="No content found for this document. Please upload and process it first."
        )

    # Build the summarization prompt
    prompt = build_summary_prompt(chunks)

    # Generate the summary
    summary = await generate_text(prompt)

    return {"summary": summary}
