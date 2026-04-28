import asyncio
from pathlib import Path

import aiofiles
from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse

from services.audio_effects import apply_effects
from services.edge_tts_service import generate_voice
from voices_config import get_voice

PREVIEW_DIR = Path("/tmp/voice_cache/previews")

router = APIRouter()


async def generate_preview_file(voice: dict) -> Path:
    PREVIEW_DIR.mkdir(parents=True, exist_ok=True)
    preview_path = PREVIEW_DIR / f"{voice['id']}.mp3"
    if preview_path.exists() and preview_path.stat().st_size > 0:
        return preview_path

    base_audio = await generate_voice(voice["preview_text"], voice["edge_voice"], voice["rate"], voice["volume"])
    processed_audio = await asyncio.to_thread(
        apply_effects,
        base_audio,
        voice["pitch_shift"],
        voice["speed_factor"],
        voice["reverb"],
        voice["echo"],
    )
    async with aiofiles.open(preview_path, "wb") as file:
        await file.write(processed_audio)
    return preview_path


@router.get("/preview/{voice_id}")
async def preview_voice(voice_id: str) -> FileResponse:
    voice = get_voice(voice_id)
    if voice is None:
        raise HTTPException(status_code=404, detail="Voice character not found.")

    preview_path = await generate_preview_file(voice)
    return FileResponse(
        preview_path, 
        media_type="audio/mpeg", 
        filename=f"{voice_id}.mp3",
        headers={"Accept-Ranges": "bytes"}
    )
