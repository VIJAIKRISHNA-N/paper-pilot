from fastapi import APIRouter, UploadFile, File, HTTPException
from services.extractor import extract_text_from_pdf
from services.preprocessor import clean_text, chunk_text
from services.embedder import generate_embeddings
from services.vector_store import build_index
import shutil
import os
import logging

router = APIRouter()
logger = logging.getLogger(__name__)


@router.post("/upload")
async def upload_pdf(file: UploadFile = File(...)):
    """
    Upload a PDF file, extract text, chunk it, generate embeddings,
    and build the FAISS index for subsequent RAG queries.
    """
    if not file.filename.endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are accepted.")

    os.makedirs("uploads", exist_ok=True)
    file_path = f"uploads/{file.filename}"

    try:
        # Save file to disk
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        logger.info(f"Saved uploaded file: {file_path}")

        # Extract text
        raw_text = extract_text_from_pdf(file_path)
        if not raw_text or len(raw_text) < 100:
            raise HTTPException(status_code=422, detail="Could not extract meaningful text from the PDF.")

        # Preprocess
        cleaned = clean_text(raw_text)
        chunks = chunk_text(cleaned, chunk_size=500, overlap=50)

        if not chunks:
            raise HTTPException(status_code=422, detail="Text chunking failed.")

        # Embed and index
        embeddings = generate_embeddings(chunks)
        build_index(embeddings, chunks)

        logger.info(f"Successfully processed '{file.filename}' — {len(chunks)} chunks indexed.")
        return {
            "status": "success",
            "message": "PDF processed and indexed successfully.",
            "filename": file.filename,
            "total_chunks": len(chunks),
            "total_characters": len(cleaned)
        }

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Upload processing error: {e}")
        raise HTTPException(status_code=500, detail=f"Processing failed: {str(e)}")
