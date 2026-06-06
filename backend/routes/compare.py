from fastapi import APIRouter, HTTPException, UploadFile, File
from typing import List
from services.extractor import extract_text_from_pdf
from services.preprocessor import clean_text, chunk_text
from services.embedder import generate_embeddings, embed_query
from services.multi_vector_store import (
    add_paper, get_all_contexts, list_papers,
    is_multi_ready, clear as clear_multi_store
)
from services.rag import USE_GROQ, USE_GEMINI
import faiss, numpy as np, shutil, os, logging

router = APIRouter()
logger = logging.getLogger(__name__)

COMPARE_SYSTEM_PROMPT = """You are an expert academic researcher specializing in comparative analysis of research papers.
You will receive excerpts from multiple research papers. Produce a detailed, structured comparison.

Format your response EXACTLY as follows:

## 📊 Comparison Overview

| Paper | Core Problem | Approach / Method | Dataset Used | Key Results | Main Limitation |
|---|---|---|---|---|---|
(fill one row per paper)

## 🔬 Methodology Deep-Dive
Compare the technical approaches in depth. What makes each method unique?

## ⚡ Strengths & Weaknesses
For each paper, list 2–3 strengths and 1–2 weaknesses.

## 🏆 Verdict
Which paper makes the stronger contribution and why? Be specific and technical.

## 🔗 Research Progression
Do these papers build on each other? Identify relationships and how the field has advanced.

Ground every claim in the provided context. Do not invent information."""


def _compare_groq(context_block: str) -> str:
    from groq import Groq
    client = Groq(api_key=os.getenv("GROQ_API_KEY"))
    resp = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[
            {"role": "system", "content": COMPARE_SYSTEM_PROMPT},
            {"role": "user",   "content": context_block},
        ],
        temperature=0.3,
        max_tokens=3000,
    )
    return resp.choices[0].message.content


def _compare_openai(context_block: str) -> str:
    import openai
    openai.api_key = os.getenv("OPENAI_API_KEY")
    resp = openai.chat.completions.create(
        model="gpt-3.5-turbo",
        messages=[
            {"role": "system", "content": COMPARE_SYSTEM_PROMPT},
            {"role": "user",   "content": context_block},
        ],
        temperature=0.3,
        max_tokens=3000,
    )
    return resp.choices[0].message.content


def _compare_gemini(context_block: str) -> str:
    import google.generativeai as genai
    genai.configure(api_key=os.getenv("GEMINI_API_KEY"))
    model = genai.GenerativeModel("gemini-1.5-flash")
    resp = model.generate_content(f"{COMPARE_SYSTEM_PROMPT}\n\n{context_block}")
    return resp.text


@router.post("/multi-upload")
async def multi_upload_pdfs(files: List[UploadFile] = File(...)):
    """
    Upload 2–4 PDF papers for comparison.
    Processes each paper independently and stores in the multi-store.
    """
    if len(files) < 2:
        raise HTTPException(status_code=400, detail="Upload at least 2 PDFs to compare.")
    if len(files) > 4:
        raise HTTPException(status_code=400, detail="Maximum 4 papers can be compared at once.")

    for f in files:
        if not f.filename.lower().endswith(".pdf"):
            raise HTTPException(status_code=400, detail=f"'{f.filename}' is not a PDF.")

    clear_multi_store()   # fresh slate for each comparison session
    os.makedirs("uploads", exist_ok=True)
    results = []

    for file in files:
        file_path = f"uploads/{file.filename}"
        try:
            with open(file_path, "wb") as buf:
                shutil.copyfileobj(file.file, buf)

            raw_text = extract_text_from_pdf(file_path)
            if not raw_text or len(raw_text) < 100:
                raise HTTPException(
                    status_code=422,
                    detail=f"Could not extract text from '{file.filename}'."
                )

            cleaned    = clean_text(raw_text)
            chunks     = chunk_text(cleaned, chunk_size=500, overlap=50)
            embeddings = generate_embeddings(chunks)

            # Build individual FAISS index for this paper
            dim   = embeddings.shape[1]
            index = faiss.IndexFlatL2(dim)
            index.add(embeddings)

            add_paper(file.filename, index, chunks)
            results.append({"filename": file.filename, "chunks": len(chunks)})
            logger.info(f"Multi-upload processed: '{file.filename}' — {len(chunks)} chunks")

        except HTTPException:
            raise
        except Exception as e:
            logger.error(f"Error processing '{file.filename}': {e}")
            raise HTTPException(status_code=500, detail=f"Failed to process '{file.filename}': {str(e)}")

    return {
        "status": "success",
        "message": f"{len(results)} papers indexed for comparison.",
        "papers": results,
    }


@router.get("/compare")
async def compare_papers():
    """
    Generate a structured comparison of all papers in the multi-store.
    """
    if not is_multi_ready():
        raise HTTPException(
            status_code=400,
            detail="Please upload at least 2 papers using /api/multi-upload first."
        )

    try:
        papers = list_papers()
        query  = "research problem methodology dataset results limitations contributions future work"
        q_emb  = embed_query(query)

        # Build a rich context block from all papers
        all_contexts = get_all_contexts(q_emb, top_k=5)
        context_block = "Compare the following research papers:\n\n"
        for i, (paper_name, chunks) in enumerate(all_contexts.items(), 1):
            clean_name = paper_name.replace(".pdf", "").replace("_", " ")
            context_block += f"=== PAPER {i}: {clean_name} ===\n"
            context_block += "\n---\n".join(chunks)
            context_block += "\n\n"

        logger.info(f"Comparing {len(papers)} papers: {papers}")

        if USE_GROQ:
            comparison = _compare_groq(context_block)
        elif USE_GEMINI:
            comparison = _compare_gemini(context_block)
        else:
            comparison = _compare_openai(context_block)

        return {
            "comparison": comparison,
            "papers": papers,
            "paper_count": len(papers),
        }

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Comparison error: {e}")
        raise HTTPException(status_code=500, detail=f"Comparison failed: {str(e)}")


@router.get("/multi-papers")
async def get_multi_papers():
    """List papers currently loaded in the multi-store."""
    papers = list_papers()
    return {
        "papers": papers,
        "ready": is_multi_ready(),
        "count": len(papers),
    }
