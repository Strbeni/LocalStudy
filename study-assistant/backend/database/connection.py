"""
database/connection.py

Manages the SQLAlchemy engine, session factory, and Base declarative class.
The DATABASE_URL is read from the .env file via python-dotenv.
"""

import os
from dotenv import load_dotenv
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker, DeclarativeBase

# Load environment variables from .env file in the backend root
load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://postgres:root@localhost:5432/studyassistant")

# Create the synchronous SQLAlchemy engine.
# pool_pre_ping=True tests the connection before use, avoiding "server closed connection" errors.
engine = create_engine(DATABASE_URL, pool_pre_ping=True, echo=False)

# SessionLocal is a factory for database sessions.
# autocommit=False means we must explicitly commit; autoflush=False lets us control when flushes happen.
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


class Base(DeclarativeBase):
    """Base class for all ORM models."""
    pass


def get_db():
    """
    FastAPI dependency that provides a database session per request.
    The session is always closed after the request completes (even on error).
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def create_tables():
    """
    Create all database tables defined in models.py if they don't already exist.
    Called once on application startup from main.py.
    """
    # Import models here to ensure they're registered with Base before create_all
    from database import models  # noqa: F401
    Base.metadata.create_all(bind=engine)
