from fastapi import APIRouter, HTTPException
from services.rag import get_context_with_metrics, USE_GROQ, USE_GEMINI
from services.vector_store import is_index_ready
import os, logging, time

router = APIRouter()
logger = logging.getLogger(__name__)

GAPS_SYSTEM_PROMPT = """You are an expert research analyst and academic advisor.
Using ONLY the provided research paper context, produce a comprehensive research gap analysis.

Structure your response EXACTLY as follows:

## 🔍 Explicit Research Gaps
Problems or limitations the authors themselves acknowledge in the paper. Quote or closely reference their words.

## 💡 Implicit Research Gaps
Limitations or unstated assumptions you can infer from the methodology, experiments, or results.

## 🚀 Future Research Directions
List 5 specific, actionable research project / thesis ideas directly derived from the gaps above.
Number them 1–5. Each should include: what to study, why it matters, and a suggested approach.

## ⭐ Novelty Score
Rate this paper's contribution: X / 10
Justification: [one or two sentences explaining the score]

## 🍎 Low-Hanging Fruit
The single easiest follow-up study someone could do right now, with minimal resources.

Be specific. Ground every point in the paper's content. Do not invent information."""


def _gaps_groq(context: str) -> str:
    from groq import Groq
    client = Groq(api_key=os.getenv("GROQ_API_KEY"))
    resp = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[
            {"role": "system", "content": GAPS_SYSTEM_PROMPT},
            {"role": "user",   "content": f"Research paper context:\n\n{context}"},
        ],
        temperature=0.4,
        max_tokens=2500,
    )
    return resp.choices[0].message.content


def _gaps_openai(context: str) -> str:
    import openai
    openai.api_key = os.getenv("OPENAI_API_KEY")
    resp = openai.chat.completions.create(
        model="gpt-3.5-turbo",
        messages=[
            {"role": "system", "content": GAPS_SYSTEM_PROMPT},
            {"role": "user",   "content": f"Research paper context:\n\n{context}"},
        ],
        temperature=0.4,
        max_tokens=2500,
    )
    return resp.choices[0].message.content


def _gaps_gemini(context: str) -> str:
    import google.generativeai as genai
    genai.configure(api_key=os.getenv("GEMINI_API_KEY"))
    model = genai.GenerativeModel("gemini-1.5-flash")
    resp = model.generate_content(f"{GAPS_SYSTEM_PROMPT}\n\nResearch paper context:\n\n{context}")
    return resp.text


@router.get("/gaps")
async def identify_research_gaps():
    """
    Identify explicit/implicit research gaps, future directions,
    novelty score, and low-hanging fruit from the uploaded paper.
    """
    if not is_index_ready():
        raise HTTPException(
            status_code=400,
            detail="No PDF indexed. Please upload a research paper first."
        )

    try:
        query = "limitations future work research gaps open problems challenges unsolved directions"
        context, metrics = get_context_with_metrics(query, top_k=6)

        logger.info("Generating research gap analysis...")
        start = time.time()

        if USE_GROQ:
            gaps = _gaps_groq(context)
            metrics["model"] = "Groq · LLaMA 3.3-70B"
        elif USE_GEMINI:
            gaps = _gaps_gemini(context)
            metrics["model"] = "Google · Gemini 1.5 Flash"
        else:
            gaps = _gaps_openai(context)
            metrics["model"] = "OpenAI · GPT-3.5 Turbo"

        metrics["gen_time_ms"] = round((time.time() - start) * 1000)
        metrics["word_count"]  = len(gaps.split())

        return {"gaps": gaps, "metrics": metrics}

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Gaps analysis error: {e}")
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")
