"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";
import { AudioPlayer } from "@/components/AudioPlayer";
import { VoiceGrid } from "@/components/VoiceGrid";
import { VoiceRecorder } from "@/components/VoiceRecorder";
import { fetchVoices, fullAudioUrl, transformVoice } from "@/lib/api";
import type { Voice } from "@/lib/voices";

type Result = {
  voice: Voice;
  audioUrl: string;
};

export default function Home() {
  const [voices, setVoices] = useState<Voice[]>([]);
  const [transcript, setTranscript] = useState("");
  const [activeVoiceId, setActiveVoiceId] = useState<string | null>(null);
  const [generatedVoiceId, setGeneratedVoiceId] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);
  const requestRef = useRef<AbortController | null>(null);

  useEffect(() => {
    fetchVoices().then(setVoices).catch((err: Error) => setError(err.message));
  }, []);

  const selectedVoice = useMemo(() => voices.find((voice) => voice.id === generatedVoiceId) ?? null, [generatedVoiceId, voices]);

  const handleTransform = async (voice: Voice) => {
    const cleanTranscript = transcript.trim();
    if (cleanTranscript.length < 2) {
      setError("Please say something before transforming!");
      return;
    }

    requestRef.current?.abort();
    const controller = new AbortController();
    requestRef.current = controller;
    setError(null);
    setActiveVoiceId(voice.id);

    try {
      const payload = await transformVoice(cleanTranscript, voice.id, controller.signal);
      const audioUrl = fullAudioUrl(payload.audio_url);
      setGeneratedVoiceId(voice.id);
      setResult({ voice, audioUrl });
    } catch (err) {
      if ((err as Error).name !== "AbortError") {
        setError((err as Error).message);
      }
    } finally {
      setActiveVoiceId(null);
    }
  };

  const resetAll = () => {
    requestRef.current?.abort();
    setTranscript("");
    setResult(null);
    setGeneratedVoiceId(null);
    setActiveVoiceId(null);
    setError(null);
  };

  return (
    <main className="galaxy-bg relative min-h-screen overflow-hidden px-4 pb-44 pt-8 sm:px-6 lg:px-8">
      <div className="particles" />
      <div className="relative z-10 mx-auto max-w-7xl">
        <header className="mb-9 text-center">
          <motion.h1
            initial={{ opacity: 0, y: -18 }}
            animate={{ opacity: 1, y: 0 }}
            className="neon-text font-orbitron text-4xl font-black text-white sm:text-6xl"
          >
            🎙️ VoiceShift
          </motion.h1>
          <p className="mt-4 text-base font-semibold text-white/70 sm:text-lg">22 Voice Characters • 100% Free • No Account Needed</p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            {["No API Key", "Works Offline", "Unlimited"].map((label) => (
              <span key={label} className="inline-flex min-h-9 items-center gap-2 rounded-full border border-white/10 bg-white/8 px-4 text-sm font-bold text-white/78">
                <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                {label}
              </span>
            ))}
          </div>
        </header>

        <VoiceRecorder onTranscriptReady={setTranscript} onReset={resetAll} inlineError={error} />

        <VoiceGrid
          voices={voices}
          transcript={transcript}
          activeVoiceId={activeVoiceId}
          generatedVoiceId={generatedVoiceId}
          onTransform={handleTransform}
        />
      </div>

      {result && selectedVoice && (
        <AudioPlayer
          voice={result.voice}
          audioUrl={result.audioUrl}
          transcript={transcript}
          onTryAnother={() => setResult(null)}
          onRecordAgain={resetAll}
        />
      )}
    </main>
  );
}
