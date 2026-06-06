import os
os.environ["USE_TF"] = "0"
os.environ["TRANSFORMERS_NO_TF"] = "1"

from sentence_transformers import SentenceTransformer
import numpy as np
import logging

logger = logging.getLogger(__name__)

# Load model once at module level
logger.info("Loading Sentence Transformer model: all-MiniLM-L6-v2")
model = SentenceTransformer('all-MiniLM-L6-v2')
logger.info("Sentence Transformer model loaded successfully")


def generate_embeddings(chunks: list) -> np.ndarray:
    """Generate embeddings for a list of text chunks."""
    logger.info(f"Generating embeddings for {len(chunks)} chunks...")
    embeddings = model.encode(chunks, show_progress_bar=True, batch_size=32)
    logger.info(f"Embeddings shape: {np.array(embeddings).shape}")
    return np.array(embeddings, dtype='float32')


def embed_query(query: str) -> np.ndarray:
    """Generate embedding for a single query string."""
    embedding = model.encode([query])
    return np.array(embedding, dtype='float32')
