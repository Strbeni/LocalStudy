"""
rag/prompt_builder.py

Builds complete, formatted prompt strings for each AI feature.

Each builder follows the same pattern:
  1. Join retrieved chunks into a single context block
  2. Wrap with task-specific instructions
  3. Return a complete prompt string ready for ollama_service.generate_text()

Keeping prompt templates here (not in routes/) ensures they're easy to
iterate on and test independently from the HTTP layer.
"""

from typing import List

# Separator used between chunks in the context block
CHUNK_SEPARATOR = "\n\n---\n\n"


def build_chat_prompt(question: str, chunks: List[str]) -> str:
    """
    Build a RAG chat prompt that constrains the model to the provided context.

    The explicit instruction "Answer ONLY based on the context below" is critical —
    it tells the model to treat the context as ground truth and refuse to speculate
    beyond it. This is the key mechanism that prevents hallucination in RAG systems.

    Args:
        question: The user's question string.
        chunks:   List of relevant text chunks retrieved from the document.

    Returns:
        A complete prompt string ready for generation.
    """
    context = CHUNK_SEPARATOR.join(chunks) if chunks else "No relevant context found."

    return f"""You are a helpful study assistant. Answer ONLY based on the context below.
If the answer is not in the context, say "I don't have enough information to answer that from this document."

Context:
{context}

Question: {question}
Answer:"""


def build_summary_prompt(chunks: List[str]) -> str:
    """
    Build a summarization prompt for study material.

    Requesting bullet points for key concepts produces output that's
    more scannable and useful for exam preparation than prose summaries.

    Args:
        chunks: List of text chunks from the document (first 20 recommended).

    Returns:
        A complete prompt string for summarization.
    """
    content = CHUNK_SEPARATOR.join(chunks) if chunks else "No content available."

    return f"""Summarize the following study material clearly and concisely.
Use bullet points for key concepts. Start with a one-sentence overview, then list the key points.

Content:
{content}

Summary:"""


def build_mcq_prompt(chunks: List[str]) -> str:
    """
    Build a multiple-choice question generation prompt.

    The explicit format instructions ensure the model produces output
    that can be parsed by the route handler into structured MCQ objects.
    The Answer line uses a letter (A/B/C/D) to make parsing unambiguous.

    Args:
        chunks: List of text chunks from the document (first 10 recommended).

    Returns:
        A complete prompt string for MCQ generation.
    """
    content = CHUNK_SEPARATOR.join(chunks) if chunks else "No content available."

    return f"""Generate exactly 5 multiple choice questions from the content below.
Format EACH question exactly like this (do not deviate from this format):

Q: [question text here]
A) [option text]
B) [option text]
C) [option text]
D) [option text]
Answer: [single letter A, B, C, or D]

Make the questions test understanding, not just recall.
Vary difficulty: include 2 easy, 2 medium, 1 challenging question.

Content:
{content}

Questions:"""
