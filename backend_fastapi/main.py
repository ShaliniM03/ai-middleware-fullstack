
from fastapi import FastAPI, HTTPException, Query
from pydantic import BaseModel, Field
from typing import List, Optional
from uuid import UUID, uuid4
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="AI Middleware API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

SUPPORTED_LANGS = {"en", "es", "fr", "de"}

class PromptRequest(BaseModel):
    prompt: str = Field(..., min_length=1)
    targetLanguage: str = Field(..., min_length=2, max_length=5)
    contextId: Optional[UUID] = None

class Insight(BaseModel):
    id: UUID
    title: str
    text: str
    metadata: dict

class Pagination(BaseModel):
    page: int
    pageSize: int
    total: int

class InsightsResponse(BaseModel):
    status: str = "SUCCESS"
    insights: List[Insight]
    pagination: Pagination

DUMMY_INSIGHTS: List[Insight] = []
for i in range(1, 37):
    DUMMY_INSIGHTS.append(Insight(
        id=uuid4(),
        title=f"Insight {i}",
        text=f"This is generated insight number {i}. It provides useful details for the user's prompt.",
        metadata={"rank": i, "category": "general" if i % 2 == 0 else "tech"}
    ))

@app.post("/api/prompt", response_model=InsightsResponse)
async def handle_prompt(req: PromptRequest, page: int = Query(1, ge=1), pageSize: int = Query(10, ge=1, le=50)):
    if not req.prompt or req.prompt.strip() == "":
        raise HTTPException(status_code=400, detail={
            "error": "INVALID_PROMPT",
            "message": "Prompt is required"
        })

    if req.targetLanguage not in SUPPORTED_LANGS:
        raise HTTPException(status_code=400, detail={
            "error": "INVALID_LANGUAGE",
            "message": "Target language is not supported"
        })

    if len(req.prompt.strip()) < 5:
        raise HTTPException(status_code=422, detail={
            "status": "NEEDS_CLARIFICATION",
            "message": "Please provide more details"
        })

    total = len(DUMMY_INSIGHTS)
    start = (page - 1) * pageSize
    end = min(start + pageSize, total)
    sliced = DUMMY_INSIGHTS[start:end]

    return InsightsResponse(
        insights=sliced,
        pagination=Pagination(page=page, pageSize=pageSize, total=total)
    )

@app.get("/api/health")
async def health():
    return {"status": "ok"}
