# 🎙️ VoiceShift — Free Voice Character Transformer

Transform your voice into 22 characters: Santa, Robot, Cat, Grandma and more.
**100% free. No API keys. No account. No limits.**

## Quick Start (with Docker)

```bash
git clone <your-repo>
cd voice-agent-system
docker-compose up --build
# Open http://localhost:3000
```

## Quick Start (without Docker)

```bash
# Backend
cd backend
pip install -r requirements.txt
sudo apt install ffmpeg   # Linux / macOS: brew install ffmpeg
uvicorn main:app --reload --port 8000

# Frontend (new terminal)
cd frontend
npm install
npm run dev
# Open http://localhost:3000
```

## Browser Requirements

- ✅ Chrome (recommended)
- ✅ Microsoft Edge
- ⚠️ Firefox (not supported — use Chrome)
- ⚠️ Safari (limited support)

## Production Note

The Web Speech API works on `localhost` during development. In production, deploy the frontend to Vercel or any HTTPS host so browser speech recognition can access the microphone securely.

## How It Works

1. Click the microphone button
2. Speak — your words are transcribed live (free, in your browser)
3. Pick any of the 22 voice characters
4. Click Preview to hear what they sound like
5. Click Transform to hear YOUR words in that voice
6. Download the MP3

## Powered By (all free)

- Web Speech API — browser built-in transcription
- edge-tts — Microsoft neural voices (free)
- librosa — audio pitch & speed effects
- FastAPI + Next.js

## API

- `GET /api/voices` returns all public voice characters.
- `GET /api/preview/{voice_id}` streams a cached preview MP3.
- `POST /api/transform` accepts `{ "transcript": "hello world", "voice_id": "santa" }` and returns an MP3 URL.

No `.env` file is required. No API key is used anywhere in the project.
