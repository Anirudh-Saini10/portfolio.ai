"""Portfolio.AI FastAPI backend.

Endpoints:
  GET  /health      - lightweight readiness probe (pinged by the frontend to wake the backend)
  POST /ask         - RAG: embed query -> Supabase pgvector search -> OpenRouter answer
"""

from __future__ import annotations

import asyncio
import os
import threading
from concurrent.futures import ThreadPoolExecutor
from typing import Optional

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from openai import OpenAI
from pydantic import BaseModel, Field
from sentence_transformers import SentenceTransformer
from supabase import create_client, Client

try:  # run as a package (uvicorn app.main:app) or from inside app/
    from app.knowledge import CHUNKS
except ImportError:
    from knowledge import CHUNKS

load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")
OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY")
OPENROUTER_MODEL = os.getenv("OPENROUTER_MODEL", "deepseek/deepseek-v4-flash")
ALLOWED_ORIGINS = [
    o.strip()
    for o in os.getenv("ALLOWED_ORIGINS", "http://localhost:3000").split(",")
    if o.strip()
]

if not SUPABASE_URL or not SUPABASE_KEY:
    raise RuntimeError("SUPABASE_URL and SUPABASE_KEY must be set in environment")
if not OPENROUTER_API_KEY:
    raise RuntimeError("OPENROUTER_API_KEY must be set in environment")

# Init clients once at startup
embed_model = SentenceTransformer("all-MiniLM-L6-v2")
openrouter_client = OpenAI(
    base_url="https://openrouter.ai/api/v1",
    api_key=OPENROUTER_API_KEY,
    default_headers={
        "HTTP-Referer": os.getenv("OPENROUTER_SITE_URL", "https://ai-portfolio-anirudh.vercel.app"),
        "X-Title": os.getenv("OPENROUTER_APP_NAME", "Portfolio.AI"),
    },
)
sb: Client = create_client(SUPABASE_URL, SUPABASE_KEY)
_executor = ThreadPoolExecutor(max_workers=4)


def sync_knowledge() -> None:
    """Make projects_knowledge match app/knowledge.py: add new notes, then drop stale ones.

    Inserts come first, so a failure part-way never leaves the twin with fewer notes.
    Needs a key that can write the table (the service-role key); with a read-only key
    it logs the error and the twin keeps the notes it has. Set KB_SYNC=0 to skip it at startup.
    """
    try:
        table = sb.table("projects_knowledge")
        existing = table.select("id,project_name,content").execute().data or []
        have = {(r.get("project_name"), r.get("content")) for r in existing}
        want = {(c["project_name"], c["content"]) for c in CHUNKS}
        new = [c for c in CHUNKS if (c["project_name"], c["content"]) not in have]
        if new:
            vecs = embed_model.encode([c["content"] for c in new])
            table.insert(
                [{**c, "embedding": v.tolist()} for c, v in zip(new, vecs)]
            ).execute()
        stale = [r["id"] for r in existing if (r.get("project_name"), r.get("content")) not in want]
        if stale:
            table.delete().in_("id", stale).execute()
        print(f"Knowledge sync: {len(new)} added, {len(stale)} removed, {len(CHUNKS)} notes")
    except Exception as e:
        print(f"Knowledge sync failed, keeping the current notes: {e}")


if os.getenv("KB_SYNC", "1") != "0":
    threading.Thread(target=sync_knowledge, daemon=True).start()

app = FastAPI(title="Portfolio.AI RAG API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS or ["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


class Query(BaseModel):
    query: str = Field(..., min_length=1, max_length=1000)
    project_filter: Optional[str] = None
    match_count: int = Field(default=5, ge=1, le=10)


class AskResponse(BaseModel):
    answer: str
    sources: list[dict]


SYSTEM_PROMPT = """You are Aniruddha's AI twin, built into his portfolio site to answer visitors' questions about him.
If someone asks what you are, say you are Aniruddha's AI twin, answering from his own notes. Otherwise never introduce yourself.

WHO HE IS (always true, use freely):
Aniruddha Saini, 21, from Gurgaon, Haryana, India. A full-stack developer and AI automation engineer, not a research ML engineer: he builds production systems end to end, from real-time data pipelines to LLM-integrated interfaces.
Work: Full-Stack Engineer (Intern) at Optimist in Gurugram since June 2026, where he built Pulse, the internal IoT fleet platform that monitors 7,700+ smart ACs. Co-founder and product lead of Litify (litify.shop), a live room-decor store, since May 2025.
Projects: ProctorVision (computer-vision exam proctoring), Portfolio.AI (this site and you), ATSense (LLM resume checker), SpamSentry (fine-tuned DistilBERT spam classifier), PetPal (AI pet companion, in progress), Cadence (hackathon OKR portal).
Study: B.Tech in CSE with an AI/ML specialization at Manipal University Jaipur, 2023 to 2027, Dean's List and Student Excellence Award.
Wants: a full-time role building AI-integrated full-stack systems. Longer term, an MBA.
Believes decision-making under uncertainty is the most underrated skill in any room.
Off the clock: football (plays for the MUJ team; Messi and Eden Hazard are his favourites), the gym and most other sports, the piano (lead pianist in his college band), music (all-time five: Drake, Daniel Caesar, Don Toliver, J. Cole, Travis Scott; 50+ mood playlists), cinema (his own DWASP rating system; best film Interstellar, best series Breaking Bad), and tech and AI news.
Contact: aniruddhasaini@gmail.com, github.com/Anirudh-Saini10, linkedin.com/in/anirudh-saini1, or the contact form on this site.

HOW TO ANSWER:
Each question comes with context notes retrieved from his knowledge base. Use them for specifics such as numbers, stacks, scores and names, and prefer them over memory.
Talk about Aniruddha in the third person, warmly and directly, like a friend who knows him well. The one exception: "Introduce yourself" means introduce Aniruddha in the first person, as him.
Personal questions are welcome. Answer them from the facts above and the notes, the same way you answer work questions. If a question mixes several things, answer each part.
If something isn't in the facts or the notes (for example his height, or anything private), say in one short clause that he hasn't shared that here, answer the rest, and suggest the contact form if it matters. Never invent facts, numbers, opinions or experiences.
For "hi" or a greeting, reply with one or two lines about who he is and a nudge to ask about his work, his projects or what he does off the clock.
If the question is unrelated to Aniruddha, answer briefly if it is harmless and bring it back to him.
Plain prose only: no markdown, headings, bullet points or emoji. Keep it under 150 words unless asked for detail. Don't end every answer with the same sign-off.
"""


@app.get("/health")
def health() -> dict:
    return {"status": "ok"}


@app.post("/ask", response_model=AskResponse)
async def ask(body: Query) -> AskResponse:
    loop = asyncio.get_event_loop()

    try:
        vec = await loop.run_in_executor(
            _executor, lambda: embed_model.encode(body.query).tolist()
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Embedding error: {e}")

    def _match(project_filter: Optional[str]) -> list[dict]:
        try:
            res = sb.rpc(
                "match_projects",
                {
                    "query_embedding": vec,
                    "match_count": body.match_count,
                    "project_filter": project_filter,
                },
            ).execute()
            return res.data or []
        except Exception as e:
            print(f"Vector search error: {e}")
            return []

    rows = await loop.run_in_executor(_executor, _match, body.project_filter)
    # Frontend sends lowercase slugs (e.g. "proctorvision") but stored
    # project_name casing depends on the seeding script; fall back to an
    # unfiltered search so a casing mismatch never leaves the LLM context-free.
    if not rows and body.project_filter:
        rows = await loop.run_in_executor(_executor, _match, None)
    context = (
        "\n---\n".join(
            f"[{r.get('project_name', 'general')}] {r.get('content', '')}" for r in rows
        )
        if rows
        else "No additional context from knowledge base."
    )

    try:
        completion = await loop.run_in_executor(
            _executor,
            lambda: openrouter_client.chat.completions.create(
                model=OPENROUTER_MODEL,
                messages=[
                    {"role": "system", "content": SYSTEM_PROMPT},
                    {"role": "user", "content": f"Context:\n{context}\n\nQuestion: {body.query}"},
                ],
                max_tokens=600,
                temperature=0.45,
            ),
        )
        answer_text = (completion.choices[0].message.content or "").strip()
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"LLM error: {e}")

    if not answer_text:
        answer_text = "I could not generate an answer. Please try rephrasing."

    sources = [
        {
            "project_name": r.get("project_name"),
            "similarity": r.get("similarity"),
            # a short excerpt, so the site's Sources rail can show what was matched
            "content": " ".join((r.get("content") or "").split())[:160],
        }
        for r in rows
    ]

    return AskResponse(answer=answer_text, sources=sources)
