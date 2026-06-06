from fastapi import APIRouter, HTTPException
from services.rag import generate_with_rag
import logging

router = APIRouter()
logger = logging.getLogger(__name__)


@router.get("/viva")
async def viva_questions():
    """Generate 15 viva examination questions from the uploaded research paper."""
    try:
        logger.info("Generating viva questions...")
        result = generate_with_rag(
            "Generate 15 comprehensive viva examination questions for this research paper",
            "viva"
        )
        return {"status": "success", "questions": result}
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Viva generation error: {e}")
        raise HTTPException(status_code=500, detail=f"Viva question generation failed: {str(e)}")
