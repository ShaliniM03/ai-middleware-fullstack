
# AI Middleware Fullstack (React + FastAPI)

This project implements the full‑stack challenge with:
- **Frontend**: React + Vite, RTK Query, Zod, client-side search, sorting, debounced input.
- **Backend**: FastAPI with validation, NEEDS_CLARIFICATION path, structured 4xx errors, and pagination.

## Getting Started

### 1) Backend
```bash
cd backend_fastapi
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### 2) Frontend
```bash
cd ../frontend_react
npm install
npm run dev
```

Open the app at http://localhost:5173
