import sys
sys.path.insert(0, '.')

print("=" * 50)
print("PAPER PILOT — BACKEND HEALTH CHECK")
print("=" * 50)

# 1. Test all route imports
try:
    from routes import summarize, literature, viva, ppt, gaps, chat, compare, upload
    print("[OK] All route imports passed")
except Exception as e:
    print(f"[FAIL] Route import error: {e}")

# 2. Test all service imports
try:
    from services import rag, vector_store, embedder, ppt_generator
    print("[OK] All service imports passed")
except Exception as e:
    print(f"[FAIL] Service import error: {e}")

# 3. Check environment
try:
    from dotenv import load_dotenv
    import os
    load_dotenv()
    groq = os.getenv("GROQ_API_KEY", "")
    openai = os.getenv("OPENAI_API_KEY", "")
    gemini = os.getenv("GEMINI_API_KEY", "")
    if groq:
        print(f"[OK] GROQ_API_KEY set ({len(groq)} chars)")
    else:
        print("[WARN] GROQ_API_KEY not set")
    if openai:
        print(f"[OK] OPENAI_API_KEY set ({len(openai)} chars)")
    if gemini:
        print(f"[OK] GEMINI_API_KEY set ({len(gemini)} chars)")
    if not groq and not openai and not gemini:
        print("[FAIL] No LLM API key set — AI features will not work!")
except Exception as e:
    print(f"[FAIL] Env check error: {e}")

# 4. Test FAISS
try:
    import faiss
    import numpy as np
    idx = faiss.IndexFlatL2(384)
    test_vec = np.random.rand(1, 384).astype("float32")
    idx.add(test_vec)
    D, I = idx.search(test_vec, 1)
    print(f"[OK] FAISS working (IndexFlatL2, dim=384, search OK)")
except Exception as e:
    print(f"[FAIL] FAISS error: {e}")

# 5. Test embedder
try:
    from services.embedder import embed_query
    vec = embed_query("test sentence for embedding")
    print(f"[OK] Embedder working (output shape: {vec.shape})")
except Exception as e:
    print(f"[FAIL] Embedder error: {e}")

# 6. Test RAG functions exist
try:
    from services.rag import generate_with_rag, generate_with_rag_metrics, get_context_with_metrics
    print("[OK] RAG service functions: generate_with_rag, generate_with_rag_metrics, get_context_with_metrics")
except Exception as e:
    print(f"[FAIL] RAG function import error: {e}")

# 7. Test vector store functions
try:
    from services.vector_store import build_index, search_index, search_index_with_scores, get_total_chunks, is_index_ready
    print("[OK] Vector store functions: all present")
except Exception as e:
    print(f"[FAIL] Vector store error: {e}")

# 8. Test FastAPI app
try:
    from main import app
    routes = [r.path for r in app.routes]
    api_routes = [r for r in routes if r.startswith("/api")]
    print(f"[OK] FastAPI app '{app.title}' — {len(api_routes)} API routes registered")
    for r in api_routes:
        print(f"     {r}")
except Exception as e:
    print(f"[FAIL] FastAPI app error: {e}")

# 9. Test python-pptx
try:
    from pptx import Presentation
    prs = Presentation()
    print("[OK] python-pptx working")
except Exception as e:
    print(f"[FAIL] python-pptx error: {e}")

# 10. Test PyMuPDF
try:
    import fitz
    print(f"[OK] PyMuPDF (fitz) v{fitz.version[0]} working")
except Exception as e:
    print(f"[FAIL] PyMuPDF error: {e}")

print("=" * 50)
print("HEALTH CHECK COMPLETE")
print("=" * 50)
