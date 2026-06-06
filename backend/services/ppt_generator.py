from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN
import os
import re
import logging

logger = logging.getLogger(__name__)

# Color scheme
DARK_BG = RGBColor(0x0F, 0x17, 0x2A)       # Deep navy
ACCENT_BLUE = RGBColor(0x3B, 0x82, 0xF6)   # Electric blue
WHITE = RGBColor(0xFF, 0xFF, 0xFF)
LIGHT_GRAY = RGBColor(0xE2, 0xE8, 0xF0)


def set_slide_background(slide, color: RGBColor):
    """Set the background color of a slide."""
    background = slide.background
    fill = background.fill
    fill.solid()
    fill.fore_color.rgb = color


def add_title_slide(prs: Presentation, title_text: str, content_lines: list):
    """Add a styled title slide."""
    slide_layout = prs.slide_layouts[6]  # Blank layout
    slide = prs.slides.add_slide(slide_layout)
    set_slide_background(slide, DARK_BG)

    # Add a decorative accent bar
    bar = slide.shapes.add_shape(
        1,  # Rectangle
        Inches(0), Inches(3.2),
        Inches(13.33), Inches(0.08)
    )
    bar.fill.solid()
    bar.fill.fore_color.rgb = ACCENT_BLUE
    bar.line.fill.background()

    # Title text box
    txBox = slide.shapes.add_textbox(Inches(1), Inches(1.2), Inches(11.33), Inches(2))
    tf = txBox.text_frame
    tf.word_wrap = True
    p = tf.paragraphs[0]
    p.text = title_text
    p.font.bold = True
    p.font.size = Pt(32)
    p.font.color.rgb = WHITE
    p.alignment = PP_ALIGN.CENTER

    # Content text box
    if content_lines:
        ctxBox = slide.shapes.add_textbox(Inches(1), Inches(3.6), Inches(11.33), Inches(3.5))
        ctf = ctxBox.text_frame
        ctf.word_wrap = True
        for i, line in enumerate(content_lines[:5]):
            clean_line = line.lstrip('- •*').strip()
            if not clean_line:
                continue
            p = ctf.paragraphs[0] if i == 0 else ctf.add_paragraph()
            p.text = f"• {clean_line}"
            p.font.size = Pt(18)
            p.font.color.rgb = LIGHT_GRAY
            p.alignment = PP_ALIGN.CENTER

    # Paper Pilot watermark
    waterBox = slide.shapes.add_textbox(Inches(10.5), Inches(6.9), Inches(2.5), Inches(0.5))
    wtf = waterBox.text_frame
    wp = wtf.paragraphs[0]
    wp.text = "Paper Pilot"
    wp.font.size = Pt(10)
    wp.font.color.rgb = ACCENT_BLUE
    wp.alignment = PP_ALIGN.RIGHT

    return slide


def add_content_slide(prs: Presentation, title_text: str, content_lines: list):
    """Add a styled content slide."""
    slide_layout = prs.slide_layouts[6]  # Blank layout
    slide = prs.slides.add_slide(slide_layout)
    set_slide_background(slide, DARK_BG)

    # Header bar
    header_bar = slide.shapes.add_shape(
        1, Inches(0), Inches(0), Inches(13.33), Inches(1.3)
    )
    header_bar.fill.solid()
    header_bar.fill.fore_color.rgb = RGBColor(0x1E, 0x29, 0x3B)
    header_bar.line.fill.background()

    # Accent line under header
    accent_line = slide.shapes.add_shape(
        1, Inches(0), Inches(1.3), Inches(13.33), Inches(0.05)
    )
    accent_line.fill.solid()
    accent_line.fill.fore_color.rgb = ACCENT_BLUE
    accent_line.line.fill.background()

    # Title
    txBox = slide.shapes.add_textbox(Inches(0.5), Inches(0.15), Inches(12), Inches(1))
    tf = txBox.text_frame
    p = tf.paragraphs[0]
    p.text = title_text
    p.font.bold = True
    p.font.size = Pt(26)
    p.font.color.rgb = WHITE

    # Content bullets
    ctxBox = slide.shapes.add_textbox(Inches(0.7), Inches(1.6), Inches(11.8), Inches(5.5))
    ctf = ctxBox.text_frame
    ctf.word_wrap = True

    first = True
    for line in content_lines[:6]:
        clean_line = line.lstrip('- •*').strip()
        if not clean_line:
            continue
        p = ctf.paragraphs[0] if first else ctf.add_paragraph()
        first = False
        p.text = f"  ▸  {clean_line}"
        p.font.size = Pt(17)
        p.font.color.rgb = LIGHT_GRAY
        p.space_after = Pt(10)

    # Slide number / watermark
    waterBox = slide.shapes.add_textbox(Inches(10.5), Inches(6.9), Inches(2.5), Inches(0.5))
    wtf = waterBox.text_frame
    wp = wtf.paragraphs[0]
    wp.text = "Paper Pilot"
    wp.font.size = Pt(10)
    wp.font.color.rgb = ACCENT_BLUE
    wp.alignment = PP_ALIGN.RIGHT

    return slide


def parse_slide_content(ppt_content: str) -> list:
    """Parse LLM output into a list of (title, content_lines) tuples."""
    slides = []

    # Split by "Slide N:" pattern
    slide_blocks = re.split(r'(?i)slide\s*\d+\s*[:\-]?\s*\n?', ppt_content)
    slide_blocks = [b.strip() for b in slide_blocks if b.strip()]

    for block in slide_blocks:
        lines = block.strip().split('\n')
        title = ""
        content_lines = []
        in_content = False

        for line in lines:
            line = line.strip()
            if not line:
                continue
            if line.upper().startswith("TITLE:"):
                title = line[6:].strip()
            elif line.upper().startswith("CONTENT:"):
                in_content = True
                rest = line[8:].strip()
                if rest:
                    content_lines.append(rest)
            elif in_content or line.startswith('-') or line.startswith('•') or line.startswith('*'):
                content_lines.append(line)

        if title or content_lines:
            slides.append((title, content_lines))

    return slides


def create_ppt(ppt_content: str, filename: str) -> str:
    """Generate a styled PowerPoint file from LLM content."""
    os.makedirs("outputs", exist_ok=True)

    prs = Presentation()
    prs.slide_width = Inches(13.33)
    prs.slide_height = Inches(7.5)

    slides_data = parse_slide_content(ppt_content)

    if not slides_data:
        # Fallback: create a single slide with all content
        slides_data = [("Paper Pilot Research Summary", ppt_content.split('\n')[:10])]

    logger.info(f"Creating PPT with {len(slides_data)} slides")

    for i, (title, content_lines) in enumerate(slides_data):
        if i == 0:
            add_title_slide(prs, title or "Research Paper Presentation", content_lines)
        else:
            add_content_slide(prs, title or f"Slide {i + 1}", content_lines)

    output_path = f"outputs/{filename}.pptx"
    prs.save(output_path)
    logger.info(f"PPT saved to: {output_path}")
    return output_path
