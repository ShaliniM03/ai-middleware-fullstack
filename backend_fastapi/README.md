
# Backend (FastAPI)

## Setup
```bash
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

- POST `/api/prompt` with JSON `{ "prompt": "...", "targetLanguage": "en", "contextId": "<uuid?>" }`
- Handles:
  - 400 for missing/invalid inputs
  - 422 with `{ status: "NEEDS_CLARIFICATION" }` if prompt too short
  - Success returns paginated `insights` when valid
