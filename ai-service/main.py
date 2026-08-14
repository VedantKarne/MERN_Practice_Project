"""
ai-service/main.py

FastAPI application entry point.
This is the Python equivalent of app.ts + server.ts in the Node.js backend.

To run:
  uvicorn main:app --reload --port 8000
"""

import logging
import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from routes import tasks

# Load environment variables from .env file
load_dotenv()

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s — %(message)s",
)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Runs on startup and shutdown.
    Equivalent to the startup logic in Node.js's server.ts startServer().
    """
    print("\n" + "="*50)
    print("🤖 TaskFlow AI Service starting up...")
    print(f"   Groq API Key: {'✅ loaded' if os.environ.get('GROQ_API_KEY') else '❌ MISSING — set GROQ_API_KEY in ai-service/.env'}")
    print(f"   Health Check: http://localhost:8000/")
    print("="*50 + "\n")
    yield
    print("🤖 TaskFlow AI Service shutting down...")


# Create the FastAPI app
app = FastAPI(
    title="TaskFlow AI Service",
    description="Python/FastAPI microservice for AI-powered features in TaskFlow.",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS — only allow calls from the Node.js backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5000"],   # Node.js backend origin only
    allow_credentials=True,
    allow_methods=["POST", "GET"],
    allow_headers=["*"],
)

# ─── Routes ──────────────────────────────────────────────────────────────────

app.include_router(tasks.router, prefix="/ai", tags=["Tasks"])


# ─── Health Check ─────────────────────────────────────────────────────────────

@app.get("/", tags=["Health"])
async def root():
    """
    Root endpoint for easy browser verification.
    """
    return {
        "service": "TaskFlow AI Microservice",
        "status": "online",
        "docs": "http://localhost:8000/docs",
        "endpoints": ["/ai/classify-priority"]
    }

@app.get("/ai/health", tags=["Health"])
async def health_check():
    """
    Used by Node.js to verify the AI service is online before calling it.
    """
    return {"status": "ok", "service": "TaskFlow AI Service"}
