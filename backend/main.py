import os
# Must be set BEFORE sentence-transformers / transformers are imported
# to prevent the Keras 3 compatibility error (no TensorFlow needed)
os.environ["USE_TF"] = "0"
os.environ["TRANSFORMERS_NO_TF"] = "1"

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes import upload, summarize, literature, viva, ppt, chat, compare, gaps
from fastapi.staticfiles import StaticFiles
import os

app = FastAPI(title="Paper Pilot Backend", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(upload.router, prefix="/api")
app.include_router(summarize.router, prefix="/api")
app.include_router(literature.router, prefix="/api")
app.include_router(viva.router, prefix="/api")
app.include_router(ppt.router, prefix="/api")
app.include_router(chat.router, prefix="/api")
app.include_router(compare.router, prefix="/api")
app.include_router(gaps.router, prefix="/api")

os.makedirs("outputs", exist_ok=True)
app.mount("/outputs", StaticFiles(directory="outputs"), name="outputs")


@app.get("/")
def root():
    return {"message": "Paper Pilot Backend is running!", "version": "1.0.0"}


@app.get("/health")
def health():
    return {"status": "ok"}
