"""
main.py

FastAPI application entry point.

Responsibilities:
  - Register all routers under the /api prefix
  - Add CORS middleware for the Vite dev server (localhost:5173)
  - Create database tables on startup
  - Serve uploaded PDFs as static files
  - Handle uncaught exceptions with a JSON error response
"""

import os
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pathlib import Path

from database.connection import create_tables
from routes.upload import router as upload_router
from routes.chat import router as chat_router
from routes.summary import router as summary_router
from routes.mcq import router as mcq_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Application lifespan handler (replaces deprecated on_event("startup")).
    Runs create_tables() once when the server starts.
    """
    # Ensure the uploads directory exists
    uploads_dir = Path(os.getenv("UPLOAD_DIR", "uploads"))
    uploads_dir.mkdir(parents=True, exist_ok=True)

    # Create all tables if they don't exist yet
    # This is idempotent — safe to call on every startup
    create_tables()

    yield  # Application runs here

    # Cleanup (if needed) goes after yield


app = FastAPI(
    title="AI Study Assistant API",
    description="RAG-powered study tool with PDF upload, chat, summarization, and MCQ generation",
    version="1.0.0",
    lifespan=lifespan
)

# CORS: Allow the Vite frontend dev server to make requests to this API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:5174", "http://127.0.0.1:5174", "http://localhost:5175"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register all route modules under the /api prefix
app.include_router(upload_router, prefix="/api", tags=["Upload"])
app.include_router(chat_router, prefix="/api", tags=["Chat"])
app.include_router(summary_router, prefix="/api", tags=["Summary"])
app.include_router(mcq_router, prefix="/api", tags=["MCQ"])

# Serve uploaded PDFs as static files under /files/
# e.g. GET /files/my-document.pdf returns the saved file
uploads_dir = Path(os.getenv("UPLOAD_DIR", "uploads"))
uploads_dir.mkdir(parents=True, exist_ok=True)
app.mount("/files", StaticFiles(directory=str(uploads_dir)), name="uploads")


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    """
    Catch any unhandled exceptions and return a structured JSON error response.
    This prevents FastAPI from returning raw HTML error pages to the frontend.
    """
    return JSONResponse(
        status_code=500,
        content={
            "error": "Internal server error",
            "detail": str(exc),
            "path": str(request.url)
        }
    )


@app.get("/api/health")
async def health_check():
    """Simple health check endpoint for testing connectivity."""
    return {"status": "ok", "service": "AI Study Assistant API"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
