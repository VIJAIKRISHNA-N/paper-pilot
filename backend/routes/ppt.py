from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse
from services.rag import generate_with_rag
from services.ppt_generator import create_ppt
import uuid
import os
import logging

router = APIRouter()
logger = logging.getLogger(__name__)


@router.get("/generate-ppt")
async def generate_ppt():
    """Generate a styled PowerPoint presentation from the uploaded research paper."""
    try:
        os.makedirs("outputs", exist_ok=True)
        logger.info("Generating PPT content via RAG...")
        ppt_content = generate_with_rag(
            "Generate complete PowerPoint slide content for this research paper with 10 slides",
            "ppt"
        )
        filename = f"scholai_{uuid.uuid4().hex[:8]}"
        file_path = create_ppt(ppt_content, filename)

        return FileResponse(
            path=file_path,
            filename=f"{filename}.pptx",
            media_type="application/vnd.openxmlformats-officedocument.presentationml.presentation"
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"PPT generation error: {e}")
        raise HTTPException(status_code=500, detail=f"PPT generation failed: {str(e)}")
