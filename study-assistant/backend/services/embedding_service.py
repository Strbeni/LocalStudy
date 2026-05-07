"""
services/embedding_service.py

Generates dense vector embeddings for text using Ollama's nomic-embed-text model.

WHAT ARE EMBEDDINGS?
  Embeddings are dense vector representations of text that capture semantic meaning.
  Words or sentences with similar meaning have vectors that point in similar directions
  in high-dimensional space — even if they share no words in common.

  For example:
    "photosynthesis" and "plants converting sunlight to energy"
    would have very similar 768-dimensional vectors, even though they share no words.

  This is what enables semantic search: instead of keyword matching,
  we compare the geometric angle between query and document vectors.

nomic-embed-text produces 768-dimensional vectors, meaning each piece of text
is represented as a list of 768 floats. This is the embedding we store in pgvector.
"""

import os
import httpx
from fastapi import HTTPException
from dotenv import load_dotenv

load_dotenv()

OLLAMA_BASE_URL = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")
EMBEDDING_MODEL = os.getenv("EMBEDDING_MODEL", "nomic-embed-text")

# 30-second timeout: embedding a short text should be fast; this guards against hangs
EMBEDDING_TIMEOUT = 30.0


async def get_embedding(text: str) -> list[float]:
    """
    Send a text string to Ollama's embedding endpoint and return the embedding vector.

    Args:
        text: The input text to embed (a single chunk or query string).

    Returns:
        A list of 768 floats representing the text's semantic position in vector space.

    Raises:
        HTTPException 503: If Ollama is unreachable or returns an error.
    """
    url = f"{OLLAMA_BASE_URL}/api/embeddings"
    payload = {
        "model": EMBEDDING_MODEL,
        "prompt": text  # Ollama embedding API uses "prompt" not "input"
    }

    try:
        async with httpx.AsyncClient(timeout=EMBEDDING_TIMEOUT) as client:
            response = await client.post(url, json=payload)
            response.raise_for_status()
    except httpx.ConnectError:
        raise HTTPException(
            status_code=503,
            detail="Cannot connect to Ollama. Make sure `ollama serve` is running on localhost:11434."
        )
    except httpx.TimeoutException:
        raise HTTPException(
            status_code=503,
            detail=f"Ollama embedding timed out after {EMBEDDING_TIMEOUT}s. Check if the model is loaded."
        )
    except httpx.HTTPStatusError as e:
        raise HTTPException(
            status_code=503,
            detail=f"Ollama embedding error: {e.response.status_code} — {e.response.text}"
        )

    data = response.json()

    # Ollama returns {"embedding": [float, float, ...]}
    if "embedding" not in data:
        raise HTTPException(
            status_code=503,
            detail=f"Unexpected Ollama response format: {data}"
        )

    return data["embedding"]
