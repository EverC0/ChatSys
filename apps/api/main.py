from io import BytesIO
import os
from uuid import uuid4

import psycopg
from dotenv import load_dotenv
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from openai import OpenAI
from pydantic import BaseModel
from pypdf import PdfReader

load_dotenv(override=True)

openai = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

DATABASE_URL = os.getenv("DATABASE_URL")
if not DATABASE_URL:
    raise RuntimeError("DATABASE_URL is not set")

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class IngestTextRequest(BaseModel):
    title: str
    source: str
    text: str


class RetrieveRequest(BaseModel):
    query: str


class ChatRequest(BaseModel):
    message: str


def get_conn():
    return psycopg.connect(DATABASE_URL)


def chunk_text(text: str, chunk_size: int = 800, overlap: int = 100) -> list[str]:
    chunks = []
    start = 0

    while start < len(text):
        end = start + chunk_size
        chunks.append(text[start:end])
        start += chunk_size - overlap

    return chunks


def embed_text(text: str) -> list[float]:
    resp = openai.embeddings.create(
        model=os.getenv("EMBEDDING_MODEL", "text-embedding-3-small"),
        input=text,
    )
    return resp.data[0].embedding


def save_document(title: str, source: str) -> str:
    document_id = str(uuid4())

    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                INSERT INTO documents (id, title, source, created_at)
                VALUES (%s, %s, %s, NOW())
                """,
                (document_id, title, source),
            )
        conn.commit()

    return document_id


def save_chunk(
    document_id: str,
    chunk_index: int,
    content: str,
    embedding: list[float],
) -> None:
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                INSERT INTO chunks
                (document_id, chunk_index, content, embedding, created_at)
                VALUES (%s, %s, %s, %s, NOW())
                """,
                (document_id, chunk_index, content, embedding),
            )
        conn.commit()


def ingest_document_text(title: str, source: str, text: str) -> dict:
    cleaned_text = text.strip()
    if not cleaned_text:
        raise HTTPException(status_code=400, detail="Document text is empty.")

    document_id = save_document(title.strip(), source.strip())
    chunks = chunk_text(cleaned_text)

    for index, chunk in enumerate(chunks):
        embedding = embed_text(chunk)
        save_chunk(document_id, index, chunk, embedding)

    return {
        "document_id": document_id,
        "title": title.strip(),
        "chunk_count": len(chunks),
        "status": "ingested",
    }


def extract_text_from_txt_or_md(content: bytes) -> str:
    try:
        return content.decode("utf-8")
    except UnicodeDecodeError as exc:
        raise HTTPException(
            status_code=400,
            detail="Only UTF-8 encoded text files are supported right now.",
        ) from exc


def extract_text_from_pdf(content: bytes) -> str:
    reader = PdfReader(BytesIO(content))
    text = "\n".join(page.extract_text() or "" for page in reader.pages)
    if not text.strip():
        raise HTTPException(
            status_code=400,
            detail="The PDF did not contain extractable text.",
        )
    return text


def extract_text_from_upload(filename: str, content: bytes) -> tuple[str, str]:
    lowered_name = filename.lower()

    if lowered_name.endswith(".pdf"):
        return extract_text_from_pdf(content), "pdf"
    if lowered_name.endswith(".txt"):
        return extract_text_from_txt_or_md(content), "txt"
    if lowered_name.endswith(".md"):
        return extract_text_from_txt_or_md(content), "md"

    raise HTTPException(
        status_code=400,
        detail="Unsupported file type. Use .pdf, .txt, or .md.",
    )


def generate_answer(message: str, context: str) -> str:
    if not context.strip():
        return "I don't have enough information in the uploaded documents to answer that."

    resp = openai.chat.completions.create(
        model=os.getenv("CHAT_MODEL", "gpt-4.1-mini"),
        temperature=0.2,
        messages=[
            {
                "role": "system",
                "content": (
                    "You are a helpful assistant. "
                    "Use only the provided context for factual claims. "
                    "If the context is insufficient, say you don't have enough information."
                ),
            },
            {
                "role": "user",
                "content": f"Question:\n{message}\n\nContext:\n{context}",
            },
        ],
    )
    return resp.choices[0].message.content or ""


def search_similar_chunks(query_embedding: list[float], top_k: int = 5) -> list[dict]:
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT
                    d.title AS document_title,
                    c.chunk_index,
                    c.content,
                    1 - (c.embedding <=> %s::vector) AS score
                FROM chunks c
                JOIN documents d ON d.id = c.document_id
                ORDER BY c.embedding <=> %s::vector
                LIMIT %s
                """,
                (query_embedding, query_embedding, top_k),
            )
            rows = cur.fetchall()
    # List comprehension remeber this...
    return [
        {
            "document_title": row[0],
            "chunk_index": row[1],
            "content": row[2],
            "score": float(row[3]),
        }
        for row in rows
    ]


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/documents")
def list_documents():
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT id, title, source, created_at
                FROM documents
                ORDER BY created_at DESC
                """
            )
            rows = cur.fetchall()

    return [
        {
            "id": str(row[0]),
            "title": row[1],
            "source": row[2],
            "created_at": row[3].isoformat(),
        }
        for row in rows
    ]


@app.post("/ingest/text")
def ingest_text(payload: IngestTextRequest):
    return ingest_document_text(payload.title, payload.source, payload.text)


@app.post("/ingest/file")
async def ingest_file(
    file: UploadFile = File(...),
    title: str | None = Form(default=None),
):
    filename = file.filename or "uploaded-document"
    content = await file.read()
    if not content:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")

    extracted_text, detected_source = extract_text_from_upload(filename, content)
    resolved_title = (title or filename).strip() or filename

    result = ingest_document_text(resolved_title, filename or detected_source, extracted_text)
    return result


@app.post("/retrieve")
def retrieve(payload: RetrieveRequest):
    query_embedding = embed_text(payload.query)
    matches = search_similar_chunks(query_embedding, top_k=5)

    return {
        "query": payload.query,
        "matches": matches,
    }


@app.post("/chat")
def chat(payload: ChatRequest):
    query_embedding = embed_text(payload.message)
    matches = search_similar_chunks(query_embedding, top_k=5)

    context = "\n\n".join(
        f"[{match['document_title']} - chunk {match['chunk_index']}]\n{match['content']}"
        for match in matches
    )

    answer = generate_answer(payload.message, context)

    return {
        "message": payload.message,
        "answer": answer,
        "sources": matches,
    }
