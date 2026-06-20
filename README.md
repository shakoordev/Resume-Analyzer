# Resume-Analyzer

AI Resume Analyzer — parse resumes and match candidates to jobs using AI.

A compact full-stack project that parses PDF resumes, extracts structured candidate profiles, and recommends jobs using embeddings, FAISS, and RAG-powered explanations. Built with a FastAPI backend and a React + Vite frontend.

## Key features

- PDF resume parsing and structured profile extraction (skills, experience, education)
- Semantic job matching using embeddings + FAISS
- RAG-based explanations and contextual recommendations
- Authentication and a user dashboard

## Tech stack

- Backend: Python, FastAPI, Uvicorn, MongoDB (configurable)
- Vector search: FAISS (local index)
- Frontend: React, Vite, Tailwind CSS
- AI: embedding models + LLMs for parsing, matching, and explanations

## Quick start (local)

1. Backend
   - Open PowerShell, go to `backend`:
     - python -m venv .venv; .\.venv\Scripts\Activate.ps1
     - pip install -r requirements.txt
     - (optional) python scripts/setup_faiss.py
     - uvicorn app.main:app --reload --port 8000

2. Frontend
   - Open PowerShell, go to `frontend`:
     - npm install
     - npm run dev
   - Open the URL shown by Vite (default: `http://localhost:5173`) and ensure the backend runs at `http://localhost:8000`.

## Repo layout (high level)

- `backend/` — FastAPI app, AI services, data, scripts
- `frontend/` — React + Vite SPA
- `data/` — job metadata and vector index
- `uploads/` — sample resumes

## Notes

- Configure API keys and environment variables in `backend/app/core/config.py` before enabling AI services.
- See `RUN.md` for detailed run and deployment notes.

## License

Add a `LICENSE` file (suggest MIT or Apache-2.0).

## Contact

Open an issue for questions, bugs, or feature requests.
