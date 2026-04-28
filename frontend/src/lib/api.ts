import type { Voice } from "./voices";

export const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export type TransformResult = {
  audio_url: string;
  voice_id: string;
};

export async function fetchVoices(): Promise<Voice[]> {
  const response = await fetch(`${API_BASE}/api/voices`, { cache: "no-store" });
  if (!response.ok) {
    throw new Error("Could not load voice characters.");
  }
  return response.json();
}

export async function transformVoice(transcript: string, voiceId: string, signal?: AbortSignal): Promise<TransformResult> {
  const timeoutController = new AbortController();
  const timeoutId = window.setTimeout(() => timeoutController.abort(), 30000);

  const relayAbort = () => timeoutController.abort();
  signal?.addEventListener("abort", relayAbort, { once: true });

  try {
    const response = await fetch(`${API_BASE}/api/transform`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ transcript, voice_id: voiceId }),
      signal: timeoutController.signal,
    });

    if (!response.ok) {
      const payload = await response.json().catch(() => null);
      throw new Error(payload?.detail ?? payload?.error ?? "Voice transformation failed.");
    }

    return response.json();
  } finally {
    window.clearTimeout(timeoutId);
    signal?.removeEventListener("abort", relayAbort);
  }
}

export function fullAudioUrl(path: string): string {
  if (path.startsWith("http")) return path;
  return `${API_BASE}${path}`;
}

export function previewUrl(voiceId: string): string {
  return `${API_BASE}/api/preview/${voiceId}`;
}
