from fastapi import APIRouter, HTTPException
from services.rag import generate_with_rag
import logging

router = APIRouter()
logger = logging.getLogger(__name__)


@router.get("/summarize")
async def summarize():
    """Generate a structured academic summary of the uploaded research paper."""
    try:
        logger.info("Generating research paper summary...")
        result = generate_with_rag(
            "Generate a comprehensive academic summary of this research paper",
            "summary"
        )
        return {"status": "success", "summary": result}
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Summary generation error: {e}")
        raise HTTPException(status_code=500, detail=f"Summary generation failed: {str(e)}")
