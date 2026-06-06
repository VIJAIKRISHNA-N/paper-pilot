# Paper Pilot — AI-Powered Academic Research Assistant

> Upload a research paper PDF → Get AI-generated summaries, literature reviews, viva questions, and PowerPoint presentations using a RAG pipeline.

---

## 🏗️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React + Vite + Tailwind CSS |
| Backend | FastAPI + Uvicorn |
| Embeddings | Sentence Transformers (`all-MiniLM-L6-v2`) |
| Vector DB | FAISS (in-memory) |
| PDF Extraction | PyMuPDF (fitz) |
| LLM | OpenAI GPT-3.5-turbo OR Google Gemini 1.5 Flash |
| PPT Generation | python-pptx |

---

## ⚡ Quick Start

### 1. Configure your API Key

Edit `backend/.env`:

```env
# Use ONE of these:
OPENAI_API_KEY=sk-your-openai-key-here
# OR
# GEMINI_API_KEY=your-gemini-api-key-here
```

### 2. Start the Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### 3. Start the Frontend

```bash
cd frontend
npm install
npm run dev
```

- Frontend → http://localhost:5173  
- Backend  → http://localhost:8000  
- API Docs → http://localhost:8000/docs

---

## 📁 Project Structure

```
scholai/
├── backend/
│   ├── main.py
│   ├── routes/         upload, summarize, literature, viva, ppt
│   ├── services/       extractor, preprocessor, embedder, vector_store, rag, ppt_generator
│   ├── uploads/        (PDF files saved here)
│   ├── outputs/        (Generated PPT files)
│   ├── .env            API keys
│   └── requirements.txt
└── frontend/
    └── src/
        ├── components/ Navbar, UploadCard, OutputBox, FeatureCard, DownloadButton, LoadingSpinner
        └── pages/      Home, Dashboard
```

---

## 🔁 End-to-End Flow

1. User uploads PDF → FastAPI saves it, extracts text with PyMuPDF
2. Text is cleaned and chunked (500-word chunks, 50-word overlap)
3. Sentence Transformer generates embeddings → FAISS index built
4. User clicks Generate → query embedded → FAISS finds top-5 chunks
5. Context + prompt sent to GPT / Gemini → structured output returned
6. For PPT: python-pptx creates a styled `.pptx` file → auto-downloaded

---

## 🔑 Switching Between OpenAI and Gemini

The backend auto-detects which key is set in `.env`:
- If `OPENAI_API_KEY` is set → uses GPT-3.5-turbo
- If only `GEMINI_API_KEY` is set → uses Gemini 1.5 Flash

---

## 📋 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/upload` | Upload and index a PDF |
| GET | `/api/summarize` | Generate structured summary |
| GET | `/api/literature` | Generate literature review table |
| GET | `/api/viva` | Generate 15 viva questions |
| GET | `/api/generate-ppt` | Download PowerPoint file |
| GET | `/docs` | Interactive Swagger API docs |

---

## ✅ Demo Checklist

- [ ] Landing page loads with animations  
- [ ] PDF upload works with drag & drop  
- [ ] Summary generated from paper content  
- [ ] Viva questions are paper-specific  
- [ ] Literature review table is formatted  
- [ ] PPT file auto-downloads  
- [ ] Loading spinners on all API calls  
- [ ] Toast notifications for success/error  

---

Paper Pilot © 2026
