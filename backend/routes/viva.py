from fastapi import APIRouter, HTTPException
from services.rag import generate_with_rag_metrics
import logging

router = APIRouter()
logger = logging.getLogger(__name__)


@router.get("/viva")
async def viva_questions():
    """Generate 15 viva examination questions with accuracy metrics."""
    try:
        logger.info("Generating viva questions...")
        data = generate_with_rag_metrics(
            "Generate 15 comprehensive viva examination questions for this research paper",
            "viva"
        )
        return {"status": "success", "questions": data["result"], "metrics": data["metrics"]}
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Viva generation error: {e}")
        raise HTTPException(status_code=500, detail=f"Viva question generation failed: {str(e)}")
