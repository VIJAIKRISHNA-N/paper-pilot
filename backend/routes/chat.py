from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List
from services.rag import (
    get_context, USE_GROQ, USE_GEMINI,
    generate_with_groq, generate_with_gemini, generate_with_openai
)
from services.vector_store import is_index_ready
import logging

router = APIRouter()
logger = logging.getLogger(__name__)

CHAT_SYSTEM_PROMPT = """You are Paper Pilot — an expert academic AI assistant.
You have been given relevant excerpts from a research paper uploaded by the user.
Answer questions based ONLY on this paper's content and context.
Be precise and technical. Cite specific details from the paper when possible.
If a question cannot be answered from the provided context, clearly say:
"This information is not available in the uploaded paper."
Keep answers focused and well-structured."""


class ChatMessage(BaseModel):
    role: str    # "user" or "assistant"
    content: str


class ChatRequest(BaseModel):
    question: str
    history: List[ChatMessage] = []


def _build_user_message(context: str, question: str) -> str:
    return f"""Relevant excerpts from the research paper:
---
{context}
---

User question: {question}"""


def _chat_groq(system: str, history: list, user_msg: str) -> str:
    from groq import Groq
    import os
    client = Groq(api_key=os.getenv("GROQ_API_KEY"))
    messages = [{"role": "system", "content": system}]
    messages.extend(history[-8:])       # last 8 exchanges max
    messages.append({"role": "user", "content": user_msg})
    resp = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=messages,
        temperature=0.4,
        max_tokens=1200,
    )
    return resp.choices[0].message.content


def _chat_openai(system: str, history: list, user_msg: str) -> str:
    import openai, os
    openai.api_key = os.getenv("OPENAI_API_KEY")
    messages = [{"role": "system", "content": system}]
    messages.extend(history[-8:])
    messages.append({"role": "user", "content": user_msg})
    resp = openai.chat.completions.create(
        model="gpt-3.5-turbo",
        messages=messages,
        temperature=0.4,
        max_tokens=1200,
    )
    return resp.choices[0].message.content


def _chat_gemini(system: str, history: list, user_msg: str) -> str:
    """Gemini doesn't support system role in multi-turn; flatten history."""
    import google.generativeai as genai, os
    genai.configure(api_key=os.getenv("GEMINI_API_KEY"))
    model = genai.GenerativeModel("gemini-1.5-flash")
    # Build a single prompt string with history
    prompt_parts = [system, "\n\n"]
    for m in history[-8:]:
        prefix = "User:" if m["role"] == "user" else "Assistant:"
        prompt_parts.append(f"{prefix} {m['content']}\n")
    prompt_parts.append(f"User: {user_msg}\nAssistant:")
    resp = model.generate_content("".join(prompt_parts))
    return resp.text


@router.post("/chat")
async def chat_with_paper(request: ChatRequest):
    """
    Conversational Q&A grounded in the uploaded research paper.
    Accepts conversation history for multi-turn chat.
    """
    if not is_index_ready():
        raise HTTPException(
            status_code=400,
            detail="No PDF indexed. Please upload a research paper first."
        )

    if not request.question.strip():
        raise HTTPException(status_code=400, detail="Question cannot be empty.")

    try:
        context = get_context(request.question, top_k=5)
        history  = [{"role": m.role, "content": m.content} for m in request.history]
        user_msg = _build_user_message(context, request.question)

        logger.info(f"Chat question: {request.question[:80]}...")

        if USE_GROQ:
            answer = _chat_groq(CHAT_SYSTEM_PROMPT, history, user_msg)
        elif USE_GEMINI:
            answer = _chat_gemini(CHAT_SYSTEM_PROMPT, history, user_msg)
        else:
            answer = _chat_openai(CHAT_SYSTEM_PROMPT, history, user_msg)

        return {"answer": answer, "question": request.question}

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Chat error: {e}")
        raise HTTPException(status_code=500, detail=f"Chat failed: {str(e)}")


@router.get("/papers")
async def list_indexed_papers():
    """Return info about currently indexed single paper."""
    from services.vector_store import faiss_index, stored_chunks
    if not is_index_ready():
        return {"indexed": False}
    return {
        "indexed": True,
        "chunks": len(stored_chunks) if stored_chunks else 0,
        "vectors": faiss_index.ntotal if faiss_index else 0,
    }
