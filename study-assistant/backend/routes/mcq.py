"""
routes/mcq.py

POST /api/mcq — Generate multiple-choice questions from a document.

Flow:
  1. Fetch first 10 chunks (enough content for 5 good questions)
  2. Build MCQ generation prompt
  3. Generate via Ollama
  4. Parse raw text response into structured [{question, options, answer}] objects
  5. Return structured MCQ list

The parsing step converts the model's formatted text output into
clean JSON objects that the frontend MCQCard component can render directly.
"""

import re
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from typing import List, Dict

from database.connection import get_db
from rag.retriever import retrieve_all_chunks
from rag.prompt_builder import build_mcq_prompt
from services.ollama_service import generate_text

router = APIRouter()


class MCQRequest(BaseModel):
    document_id: int


def parse_mcq_response(raw_text: str) -> List[Dict]:
    """
    Parse the LLM's formatted MCQ text output into structured dictionaries.

    Expected input format (per question):
        Q: [question text]
        A) [option]
        B) [option]
        C) [option]
        D) [option]
        Answer: [A/B/C/D]

    Returns:
        List of dicts: [{question, options: {A, B, C, D}, answer}, ...]

    Falls back to empty list (rather than crashing) if the model deviates from the format.
    """
    mcqs = []

    # Split on "Q:" to isolate each question block
    # The pattern accounts for optional whitespace and newlines before "Q:"
    question_blocks = re.split(r'\n\s*Q:', raw_text)

    for block in question_blocks:
        block = block.strip()
        if not block:
            continue

        # Add back the "Q:" prefix that was consumed by the split
        block = "Q: " + block if not block.startswith("Q:") else block

        try:
            # Extract question text (between "Q:" and the first option line)
            q_match = re.search(r'Q:\s*(.+?)(?=\nA\))', block, re.DOTALL)
            a_match = re.search(r'A\)\s*(.+?)(?=\nB\))', block, re.DOTALL)
            b_match = re.search(r'B\)\s*(.+?)(?=\nC\))', block, re.DOTALL)
            c_match = re.search(r'C\)\s*(.+?)(?=\nD\))', block, re.DOTALL)
            d_match = re.search(r'D\)\s*(.+?)(?=\nAnswer:)', block, re.DOTALL)
            ans_match = re.search(r'Answer:\s*([ABCD])', block, re.IGNORECASE)

            # All parts must be present for a valid MCQ
            if all([q_match, a_match, b_match, c_match, d_match, ans_match]):
                mcqs.append({
                    "question": q_match.group(1).strip(),
                    "options": {
                        "A": a_match.group(1).strip(),
                        "B": b_match.group(1).strip(),
                        "C": c_match.group(1).strip(),
                        "D": d_match.group(1).strip(),
                    },
                    "answer": ans_match.group(1).upper()
                })
        except Exception:
            # If a single question block fails to parse, skip it rather than crashing
            continue

    return mcqs


@router.post("/mcq")
async def generate_mcqs(
    request: MCQRequest,
    db: Session = Depends(get_db)
):
    """
    Generate 5 multiple-choice questions from a document.

    Returns:
        {mcqs: [{question, options: {A, B, C, D}, answer}]}
    """
    # Fetch first 10 chunks — enough content for 5 meaningful questions
    chunks = await retrieve_all_chunks(
        document_id=request.document_id,
        db=db,
        limit=10
    )

    if not chunks:
        raise HTTPException(
            status_code=404,
            detail="No content found for this document."
        )

    # Build the MCQ prompt
    prompt = build_mcq_prompt(chunks)

    # Generate raw MCQ text from Ollama
    raw_response = await generate_text(prompt)

    # Parse the structured output
    mcqs = parse_mcq_response(raw_response)

    if not mcqs:
        # If parsing fails completely, return the raw text so the user still gets value
        return {
            "mcqs": [],
            "raw_response": raw_response,
            "parse_error": "Could not parse MCQs into structured format. See raw_response."
        }

    return {"mcqs": mcqs}
