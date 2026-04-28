import asyncio
import logging
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from routes.preview import generate_preview_file, router as preview_router
from routes.transform import router as transform_router
from voices_config import VOICES, public_voice

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("voice-agent")

CACHE_DIR = Path("/tmp/voice_cache/previews")
OUTPUT_DIR = Path("/tmp/voice_outputs")


async def warm_preview_cache() -> None:
    for voice in VOICES:
        try:
            await generate_preview_file(voice)
            logger.info("Cached preview for %s", voice["id"])
        except Exception:
            logger.exception("Failed to cache preview for %s", voice["id"])


@asynccontextmanager
async def lifespan(app: FastAPI):
    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    asyncio.create_task(warm_preview_cache())
    yield


app = FastAPI(title="VoiceShift API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["Content-Disposition", "Content-Type"],
)

app.include_router(transform_router, prefix="/api")
app.include_router(preview_router, prefix="/api")

app.mount("/outputs", StaticFiles(directory=str(OUTPUT_DIR)), name="outputs")
app.mount("/previews", StaticFiles(directory=str(CACHE_DIR)), name="previews")


@app.get("/api/voices")
async def voices() -> list[dict]:
    return [public_voice(voice) for voice in VOICES]


@app.get("/api/health")
async def health() -> dict:
    return {"ok": True, "voices": len(VOICES)}
