"""
database/models.py

ORM models for the Study Assistant.

Two tables:
  - documents: stores metadata about each uploaded PDF
  - chunks: stores text segments with their vector embeddings

pgvector's Vector type allows storing dense float arrays directly in Postgres
and querying them with cosine distance (<=>), inner product (<#>), or L2 distance (<->).
"""

from datetime import datetime
from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from pgvector.sqlalchemy import Vector

from database.connection import Base


class Document(Base):
    """
    Represents an uploaded PDF document.

    Columns:
        id           — auto-incrementing primary key
        filename     — original name of the uploaded file
        original_path — path where the file is saved on disk (in uploads/)
        created_at   — timestamp when the record was created
    """
    __tablename__ = "documents"

    id = Column(Integer, primary_key=True, index=True)
    filename = Column(String(255), nullable=False)
    original_path = Column(String(512), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    # One document has many chunks; cascade deletes chunks when doc is deleted
    chunks = relationship("Chunk", back_populates="document", cascade="all, delete-orphan")


class Chunk(Base):
    """
    Represents a single text segment extracted from a document.

    Columns:
        id           — auto-incrementing primary key
        document_id  — foreign key linking to the parent Document
        chunk_text   — the raw text content of this segment
        embedding    — 768-dimensional float vector (from nomic-embed-text)
        chunk_index  — position of this chunk within the document (0-based)
        created_at   — timestamp when the record was created

    The embedding column uses pgvector's Vector(768) type.
    768 dimensions corresponds to nomic-embed-text's output size.
    """
    __tablename__ = "chunks"

    id = Column(Integer, primary_key=True, index=True)
    document_id = Column(Integer, ForeignKey("documents.id"), nullable=False, index=True)
    chunk_text = Column(Text, nullable=False)

    # Vector(768): stores a 768-dimensional embedding for semantic search
    embedding = Column(Vector(768), nullable=True)

    chunk_index = Column(Integer, nullable=False, default=0)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    # Many-to-one: each chunk belongs to one document
    document = relationship("Document", back_populates="chunks")
