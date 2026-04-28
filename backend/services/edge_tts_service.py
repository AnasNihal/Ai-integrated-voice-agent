import edge_tts


async def generate_voice(text: str, voice: str, rate: str, volume: str) -> bytes:
    """Generate speech using the free edge-tts Microsoft neural voices."""
    communicate = edge_tts.Communicate(text, voice, rate=rate, volume=volume)
    audio_chunks: list[bytes] = []
    async for chunk in communicate.stream():
        if chunk["type"] == "audio":
            audio_chunks.append(chunk["data"])
    return b"".join(audio_chunks)
