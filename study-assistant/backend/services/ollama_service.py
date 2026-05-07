"""
services/ollama_service.py

Handles text generation via Ollama's /api/generate endpoint.

Uses gemma2:2b — a compact, instruction-tuned model from Google that:
  - Fits in 8GB RAM (quantized to ~1.6GB on disk)
  - Generates coherent, instruction-following responses
  - Runs fast enough for interactive use on consumer hardware

Stream mode is disabled (stream: false) so we get the complete response
in a single HTTP response, simplifying error handling and JSON parsing.
"""

import os
import httpx
from fastapi import HTTPException
from dotenv import load_dotenv

load_dotenv()

OLLAMA_BASE_URL = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")
GENERATION_MODEL = os.getenv("GENERATION_MODEL", "gemma2:2b")

# 120-second timeout: generation can be slow for long prompts with context
# This is intentionally generous to avoid false timeouts on first load
GENERATION_TIMEOUT = 120.0


async def generate_text(prompt: str) -> str:
    """
    Send a prompt to Ollama's generation endpoint and return the response text.

    Args:
        prompt: The complete, formatted prompt string (including context and instructions).

    Returns:
        The model's generated response as a plain string.

    Raises:
        HTTPException 503: If Ollama is unreachable, times out, or returns an error.
    """
    url = f"{OLLAMA_BASE_URL}/api/generate"
    payload = {
        "model": GENERATION_MODEL,
        "prompt": prompt,
        "stream": False,  # Get the full response at once rather than streaming tokens
        "options": {
            "temperature": 0.3,   # Lower temperature = more factual, less creative
            "num_predict": 1024,  # Maximum tokens to generate per response
        }
    }

    try:
        async with httpx.AsyncClient(timeout=GENERATION_TIMEOUT) as client:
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
            detail=f"Ollama generation timed out after {GENERATION_TIMEOUT}s. Try a shorter prompt or faster model."
        )
    except httpx.HTTPStatusError as e:
        raise HTTPException(
            status_code=503,
            detail=f"Ollama generation error: {e.response.status_code} — {e.response.text}"
        )

    data = response.json()

    # Ollama non-stream response format: {"response": "...", "done": true, ...}
    if "response" not in data:
        raise HTTPException(
            status_code=503,
            detail=f"Unexpected Ollama response format: {data}"
        )

    return data["response"].strip()
