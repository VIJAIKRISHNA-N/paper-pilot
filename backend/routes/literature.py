from fastapi import APIRouter, HTTPException
from services.rag import generate_with_rag_metrics
import logging

router = APIRouter()
logger = logging.getLogger(__name__)


@router.get("/literature")
async def literature_review():
    """Generate a literature review comparison table with accuracy metrics."""
    try:
        logger.info("Generating literature review table...")
        data = generate_with_rag_metrics(
            "Generate a literature review comparison table for all methods, papers, and approaches mentioned in this research paper",
            "literature"
        )
        return {"status": "success", "review": data["result"], "metrics": data["metrics"]}
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Literature review error: {e}")
        raise HTTPException(status_code=500, detail=f"Literature review generation failed: {str(e)}")
