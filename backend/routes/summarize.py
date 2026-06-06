from fastapi import APIRouter, HTTPException
from services.rag import generate_with_rag_metrics
import logging

router = APIRouter()
logger = logging.getLogger(__name__)


@router.get("/summarize")
async def summarize():
    """Generate a structured academic summary with accuracy metrics."""
    try:
        logger.info("Generating research paper summary...")
        data = generate_with_rag_metrics(
            "Generate a comprehensive academic summary of this research paper",
            "summary"
        )
        return {"status": "success", "summary": data["result"], "metrics": data["metrics"]}
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Summary generation error: {e}")
        raise HTTPException(status_code=500, detail=f"Summary generation failed: {str(e)}")
