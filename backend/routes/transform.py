import asyncio
import uuid
from pathlib import Path

import aiofiles
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from services.audio_effects import apply_effects
from services.edge_tts_service import generate_voice
from voices_config import get_voice

OUTPUT_DIR = Path("/tmp/voice_outputs")

router = APIRouter()


class TransformRequest(BaseModel):
    transcript: str
    voice_id: str


@router.post("/transform")
async def transform_voice(payload: TransformRequest) -> dict:
    transcript = payload.transcript.strip()
    if len(transcript) < 2:
        raise HTTPException(status_code=400, detail="Please say something before transforming!")

    voice = get_voice(payload.voice_id)
    if voice is None:
        raise HTTPException(status_code=404, detail="Voice character not found.")

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    base_audio = await generate_voice(transcript, voice["edge_voice"], voice["rate"], voice["volume"])
    processed_audio = await asyncio.to_thread(
        apply_effects,
        base_audio,
        voice["pitch_shift"],
        voice["speed_factor"],
        voice["reverb"],
        voice["echo"],
    )

    filename = f"{uuid.uuid4().hex}.mp3"
    output_path = OUTPUT_DIR / filename
    async with aiofiles.open(output_path, "wb") as file:
        await file.write(processed_audio)

    return {"audio_url": f"/outputs/{filename}", "voice_id": voice["id"]}
