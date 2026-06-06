"""
Multi-paper vector store — stores a separate FAISS index per paper.
Used by the Compare Papers feature.
"""
import faiss
import numpy as np
import logging

logger = logging.getLogger(__name__)

# { paper_name: { "index": faiss_index, "chunks": [...] } }
_papers: dict = {}


def add_paper(name: str, index, chunks: list):
    """Store a processed paper's index and chunks."""
    _papers[name] = {"index": index, "chunks": list(chunks)}
    logger.info(f"Multi-store: added '{name}' ({len(chunks)} chunks). Total papers: {len(_papers)}")


def get_paper_context(name: str, query_embedding: np.ndarray, top_k: int = 4) -> list:
    """Retrieve top-k relevant chunks from a specific paper."""
    if name not in _papers:
        return []
    paper = _papers[name]
    distances, indices = paper["index"].search(query_embedding, top_k)
    return [paper["chunks"][i] for i in indices[0] if 0 <= i < len(paper["chunks"])]


def get_all_contexts(query_embedding: np.ndarray, top_k: int = 4) -> dict:
    """Retrieve top-k chunks from ALL stored papers. Returns {name: [chunks]}."""
    return {name: get_paper_context(name, query_embedding, top_k) for name in _papers}


def list_papers() -> list:
    """Return list of stored paper names."""
    return list(_papers.keys())


def is_multi_ready() -> bool:
    """True when at least 2 papers are stored."""
    return len(_papers) >= 2


def clear():
    """Clear all stored papers."""
    _papers.clear()
    logger.info("Multi-store cleared.")
