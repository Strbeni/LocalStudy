"""
rag/retriever.py

Performs vector similarity search to retrieve the most relevant chunks for a query.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
RAG (Retrieval-Augmented Generation) — Full Pipeline Explanation
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

RAG prevents hallucination by grounding the LLM's response in real retrieved text.
Instead of relying on the model's parametric memory, we:

  1. Convert user query to embedding
       → "What is photosynthesis?" becomes a 768-dimensional float vector

  2. Find the most semantically similar chunks via cosine similarity
       → Search the chunks table using pgvector's <=> operator
       → Returns the 5 chunks whose embeddings are most similar to the query

  3. Inject those chunks as context into the prompt
       → The prompt explicitly instructs the model to answer ONLY from context

  4. The LLM generates an answer ONLY from that context
       → This bounds the model to document content, preventing confabulation

Cosine Similarity Explained:
  - Measures the angle between two vectors in 768-dimensional space
  - Score of 1.0 = identical direction = semantically identical
  - Score of 0.0 = perpendicular = completely unrelated
  - Score of -1.0 = opposite directions = semantically opposite

pgvector's <=> operator:
  - Computes cosine DISTANCE = 1 - cosine_similarity
  - So ORDER BY embedding <=> :query_vec ASC returns the MOST similar chunks first
  - (Smallest distance = most similar)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
"""

from typing import List
from sqlalchemy.orm import Session
from sqlalchemy import text

from services.embedding_service import get_embedding


async def retrieve_similar_chunks(
    query_text: str,
    document_id: int,
    db: Session,
    top_k: int = 5
) -> List[str]:
    """
    Find the top-k most semantically similar chunks to the query within a document.

    Args:
        query_text:  The user's question or query string.
        document_id: Restricts search to chunks belonging to this document.
        db:          SQLAlchemy session (injected by FastAPI dependency).
        top_k:       Number of chunks to return (default: 5).

    Returns:
        A list of chunk text strings, ordered by relevance (most relevant first).
    """
    # Step 1: Convert the query to a 768-dim embedding using the same model
    # as was used when ingesting the document chunks
    query_embedding = await get_embedding(query_text)

    # Step 2: Format the embedding as a Postgres vector literal string
    # pgvector expects the format: '[0.1, 0.2, ..., 0.768]'
    embedding_str = "[" + ",".join(str(v) for v in query_embedding) + "]"

    # Step 3: Raw SQL query using pgvector's <=> cosine distance operator
    # ORDER BY ... ASC means smallest distance (most similar) comes first
    # We filter by document_id to scope search to the uploaded document
    sql = text("""
        SELECT chunk_text
        FROM chunks
        WHERE document_id = :document_id
          AND embedding IS NOT NULL
        ORDER BY embedding <=> CAST(:query_embedding AS vector)
        LIMIT :top_k
    """)

    result = db.execute(sql, {
        "document_id": document_id,
        "query_embedding": embedding_str,
        "top_k": top_k
    })

    rows = result.fetchall()

    # Return just the text strings (not the full row objects)
    return [row[0] for row in rows]


async def retrieve_all_chunks(
    document_id: int,
    db: Session,
    limit: int = 20
) -> List[str]:
    """
    Fetch the first N chunks for a document in order (for summarization/MCQ).

    For summarization and MCQ generation we don't need semantic retrieval —
    we just want the first portion of the document's content.

    Args:
        document_id: The document to fetch chunks for.
        db:          SQLAlchemy session.
        limit:       Maximum number of chunks to return.

    Returns:
        A list of chunk text strings in document order.
    """
    sql = text("""
        SELECT chunk_text
        FROM chunks
        WHERE document_id = :document_id
        ORDER BY chunk_index ASC
        LIMIT :limit
    """)

    result = db.execute(sql, {"document_id": document_id, "limit": limit})
    rows = result.fetchall()
    return [row[0] for row in rows]
