# ✈️ Paper Pilot — AI-Powered Academic Research Assistant

> Upload a research paper PDF → Get AI-generated summaries, literature reviews, viva questions, presentations, research gap analysis, and conversational Q&A using a RAG pipeline.

---

## 🚀 Live Features

| Tool | Description |
|---|---|
| 📄 **Smart Summary** | 7-section structured academic summary |
| 📚 **Literature Review** | Auto-generated markdown comparison table |
| 🎓 **Viva Questions** | 15 categorized exam questions |
| 📊 **PPT Generator** | Download a styled 10-slide `.pptx` |
| 🔍 **Research Gaps** | Gap analysis + novelty score + future directions |
| 💬 **Chat with Paper** | Multi-turn conversational Q&A |
| ⚖️ **Compare Papers** | Upload 2–4 papers → structured comparison |
| 📈 **Accuracy Metrics** | Real FAISS confidence scores + generation time per tool |

---

## 🛠️ Tech Stack

**Frontend:** React 19 · Vite 8 · Tailwind CSS · Axios · Lucide Icons  
**Backend:** FastAPI · Uvicorn · PyMuPDF · Sentence Transformers · FAISS  
**LLMs:** Groq LLaMA 3.3-70B → OpenAI GPT-3.5 → Google Gemini 1.5 Flash  
**Auth:** localStorage-based login/signup (frontend)

---

## ⚙️ Setup & Run

### Prerequisites
- Python 3.10+
- Node.js 18+
- A free [Groq API key](https://console.groq.com/keys)

---

### 1. Clone the repo

```bash
git clone https://github.com/VIJAIKRISHNA-N/paper-pilot.git
cd paper-pilot
```

---

### 2. Backend Setup

```bash
cd backend
pip install -r requirements.txt
```

Create a `.env` file inside `backend/`:

```env
# Required — get free key at https://console.groq.com/keys
GROQ_API_KEY=your_groq_api_key_here

# Optional fallbacks
OPENAI_API_KEY=
GEMINI_API_KEY=
```

Start the backend:

```bash
python -m uvicorn main:app --reload --port 8000
```

Backend runs at → `http://localhost:8000`  
API docs at → `http://localhost:8000/docs`

---

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at → `http://localhost:5173`

---

### 4. Open the App

1. Go to `http://localhost:5173`
2. Click **Launch App** → Sign up or use **Demo Account**
3. Upload a research paper PDF
4. Pick any AI tool from the sidebar

---

## 📁 Project Structure

```
paper-pilot/
├── backend/
│   ├── main.py                  ← FastAPI entry point
│   ├── requirements.txt
│   ├── .env                     ← API keys (DO NOT commit)
│   ├── routes/
│   │   ├── summarize.py
│   │   ├── literature.py
│   │   ├── viva.py
│   │   ├── ppt.py
│   │   ├── gaps.py
│   │   ├── chat.py
│   │   ├── compare.py
│   │   └── upload.py
│   └── services/
│       ├── rag.py               ← RAG pipeline + metrics
│       ├── vector_store.py      ← FAISS index + similarity scores
│       ├── embedder.py          ← Sentence Transformers
│       └── ppt_generator.py     ← python-pptx
│
└── frontend/
    ├── index.html
    ├── package.json
    └── src/
        ├── App.jsx              ← Routes + auth guard
        ├── index.css            ← Premium black design system
        ├── pages/
        │   ├── Home.jsx
        │   ├── Login.jsx
        │   ├── Dashboard.jsx
        │   └── About.jsx
        └── components/
            ├── Navbar.jsx
            ├── UploadCard.jsx
            ├── OutputBox.jsx
            ├── ChatBox.jsx
            ├── MetricsCard.jsx  ← Accuracy metrics display
            ├── MultiUploadCard.jsx
            └── LoadingSpinner.jsx
```

---

## 🔑 API Key Priority

The backend auto-detects which LLM to use in this priority order:

```
Groq (LLaMA 3.3-70B)  →  OpenAI (GPT-3.5)  →  Gemini (1.5 Flash)
```

At least **one** key must be set in `.env` for AI features to work.

---

## 📊 Accuracy Metrics

After each tool generates output, Paper Pilot shows **real** metrics:

- **FAISS Retrieval Confidence** — derived from L2 similarity distances
- **Paper Coverage** — % of indexed chunks actually used
- **Generation Time** — actual LLM response time in ms/s
- **Model Used** — which LLM handled the request
- **Word Count** — output length

---

## 🔒 Security Notes

- The `.env` file is in `.gitignore` — **never commit your API keys**
- User auth is localStorage-based (frontend only) — suitable for demos
- PDFs are processed in-memory and not stored permanently

---

Paper Pilot © 2026 — Built with RAG · FAISS · FastAPI · React
