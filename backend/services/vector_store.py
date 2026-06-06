import faiss
import numpy as np
import logging

logger = logging.getLogger(__name__)

# Global in-memory state
faiss_index = None
stored_chunks = []


def build_index(embeddings: np.ndarray, chunks: list):
    """Build a new FAISS flat L2 index from embeddings."""
    global faiss_index, stored_chunks
    dim = embeddings.shape[1]
    faiss_index = faiss.IndexFlatL2(dim)
    faiss_index.add(embeddings)
    stored_chunks = list(chunks)
    logger.info(f"FAISS index built with {faiss_index.ntotal} vectors (dim={dim})")


def search_index(query_embedding: np.ndarray, top_k: int = 5) -> list:
    """Search the FAISS index for top-k nearest chunks."""
    global faiss_index, stored_chunks
    if faiss_index is None or faiss_index.ntotal == 0:
        logger.warning("FAISS index is empty. Upload a PDF first.")
        return []
    distances, indices = faiss_index.search(query_embedding, top_k)
    results = []
    for i in indices[0]:
        if 0 <= i < len(stored_chunks):
            results.append(stored_chunks[i])
    logger.info(f"Retrieved {len(results)} relevant chunks from FAISS")
    return results


def is_index_ready() -> bool:
    """Check if a FAISS index has been built."""
    return faiss_index is not None and faiss_index.ntotal > 0
