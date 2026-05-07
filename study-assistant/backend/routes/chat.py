"""
routes/chat.py

POST /api/chat — RAG-powered question answering.

Flow:
  1. Receive question + document_id
  2. Retrieve top 5 semantically similar chunks
  3. Build prompt with context
  4. Generate answer via Ollama
  5. Return answer + source chunks (for transparency)
"""

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from database.connection import get_db
from rag.retriever import retrieve_similar_chunks
from rag.prompt_builder import build_chat_prompt
from services.ollama_service import generate_text

router = APIRouter()


class ChatRequest(BaseModel):
    question: str
    document_id: int


@router.post("/chat")
async def chat(
    request: ChatRequest,
    db: Session = Depends(get_db)
):
    """
    Answer a question about a document using RAG.

    The "sources" in the response are the actual chunk texts that were used
    to generate the answer — useful for transparency and citation.

    Returns:
        {answer: str, sources: list[str]}
    """
    if not request.question.strip():
        raise HTTPException(status_code=400, detail="Question cannot be empty.")

    # Retrieve the 5 most relevant chunks for this question
    chunks = await retrieve_similar_chunks(
        query_text=request.question,
        document_id=request.document_id,
        db=db,
        top_k=5
    )

    if not chunks:
        raise HTTPException(
            status_code=404,
            detail="No content found for this document. It may not have been processed yet."
        )

    # Build the full RAG prompt
    prompt = build_chat_prompt(question=request.question, chunks=chunks)

    # Generate the answer using Ollama
    answer = await generate_text(prompt)

    return {
        "answer": answer,
        "sources": chunks  # Return source chunks so the UI can show "Based on:" citations
    }
