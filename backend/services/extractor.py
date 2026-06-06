import fitz  # PyMuPDF
import logging

logger = logging.getLogger(__name__)


def extract_text_from_pdf(pdf_path: str) -> str:
    """Extract all text from a PDF file using PyMuPDF."""
    try:
        doc = fitz.open(pdf_path)
        full_text = ""
        for page_num, page in enumerate(doc):
            text = page.get_text()
            full_text += text + "\n"
            logger.info(f"Extracted text from page {page_num + 1}/{len(doc)}")
        doc.close()
        logger.info(f"Total extracted characters: {len(full_text)}")
        return full_text.strip()
    except Exception as e:
        logger.error(f"Error extracting text from PDF: {e}")
        raise
