import os
import logging
from dotenv import load_dotenv
from services.embedder import embed_query
from services.vector_store import search_index, is_index_ready

load_dotenv()
logger = logging.getLogger(__name__)

# Determine which LLM provider to use (priority: Groq > OpenAI > Gemini)
GROQ_API_KEY   = os.getenv("GROQ_API_KEY", "")
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "")
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")

USE_GROQ   = bool(GROQ_API_KEY)
USE_GEMINI = bool(GEMINI_API_KEY) and not USE_GROQ and not bool(OPENAI_API_KEY)
USE_OPENAI = bool(OPENAI_API_KEY) and not USE_GROQ

if USE_GROQ:
    from groq import Groq
    groq_client = Groq(api_key=GROQ_API_KEY)
    logger.info("Using Groq API for generation (llama-3.3-70b-versatile)")
elif USE_GEMINI:
    import google.generativeai as genai
    genai.configure(api_key=GEMINI_API_KEY)
    gemini_model = genai.GenerativeModel('gemini-1.5-flash')
    logger.info("Using Google Gemini API for generation")
else:
    import openai
    openai.api_key = OPENAI_API_KEY
    logger.info("Using OpenAI API for generation")


SYSTEM_PROMPTS = {
    "summary": """You are an expert academic assistant. 
Using ONLY the provided research paper context, generate a structured summary with these sections:
1. Problem Statement
2. Proposed Methodology
3. Key Contributions (bullet points)
4. Experimental Setup
5. Results and Findings
6. Limitations
7. Conclusion
Be specific and technical. Use the exact details from the paper.""",

    "literature": """You are an expert academic assistant.
Using the provided research paper context, generate a literature review comparison table.
For each paper/method/approach mentioned in the context, provide a row in a markdown table with columns:
| Paper / Method | Year | Technique | Dataset | Results | Limitations |
Extract this information from the text. If a detail is not mentioned, write 'Not specified'.
Always output a proper markdown table.""",

    "viva": """You are an expert academic viva examiner.
Using the provided research paper context, generate exactly 15 viva examination questions.
Include:
- 5 Conceptual questions (understanding of core ideas) — label with [CONCEPTUAL]
- 5 Technical/Implementation questions (why specific tools/methods were chosen) — label with [TECHNICAL]
- 3 Comparative questions (comparison with other methods) — label with [COMPARATIVE]
- 2 Future scope questions — label with [FUTURE SCOPE]
Number each question 1–15. Make them specific to the content provided.""",

    "ppt": """You are an expert academic presentation creator.
Using the provided research paper context, generate structured PowerPoint slide content.
Create content for exactly 10 slides in this EXACT format (use these exact keywords):

Slide 1:
TITLE: [Title of the paper and authors if available]
CONTENT:
- [bullet 1]
- [bullet 2]

Slide 2:
TITLE: Problem Statement
CONTENT:
- [bullet 1]
- [bullet 2]

Continue for slides 3 through 10 covering:
Slide 3: Objectives
Slide 4: Literature Review Summary
Slide 5: Proposed System Architecture
Slide 6: Methodology
Slide 7: Results and Performance Metrics
Slide 8: Comparison with Existing Systems
Slide 9: Conclusion
Slide 10: Future Work

Maximum 5 bullet points per slide. Be concise and specific."""
}


def get_context(query: str, top_k: int = 5) -> str:
    """Retrieve relevant context chunks from FAISS."""
    query_embedding = embed_query(query)
    relevant_chunks = search_index(query_embedding, top_k=top_k)
    context = "\n\n---\n\n".join(relevant_chunks)
    return context


def generate_with_groq(system_prompt: str, user_prompt: str) -> str:
    """Generate text using Groq (llama-3.3-70b-versatile)."""
    response = groq_client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user",   "content": user_prompt}
        ],
        temperature=0.4,
        max_tokens=2500
    )
    return response.choices[0].message.content


def generate_with_openai(system_prompt: str, user_prompt: str) -> str:
    """Generate text using OpenAI GPT-3.5-turbo."""
    response = openai.chat.completions.create(
        model="gpt-3.5-turbo",
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user",   "content": user_prompt}
        ],
        temperature=0.4,
        max_tokens=2500
    )
    return response.choices[0].message.content


def generate_with_gemini(system_prompt: str, user_prompt: str) -> str:
    """Generate text using Google Gemini."""
    full_prompt = f"{system_prompt}\n\n{user_prompt}"
    response = gemini_model.generate_content(full_prompt)
    return response.text


def generate_with_rag(query: str, task: str) -> str:
    """Full RAG pipeline: retrieve context → generate with LLM."""
    if not is_index_ready():
        raise ValueError("No PDF has been uploaded and processed. Please upload a PDF first.")

    context = get_context(query, top_k=5)
    system_prompt = SYSTEM_PROMPTS[task]
    user_prompt = f"""Context from research paper:
{context}

Task: {query}

Please generate the output based strictly on the context provided above."""

    logger.info(f"Calling LLM for task: {task}")

    if USE_GROQ:
        return generate_with_groq(system_prompt, user_prompt)
    elif USE_GEMINI:
        return generate_with_gemini(system_prompt, user_prompt)
    else:
        return generate_with_openai(system_prompt, user_prompt)
