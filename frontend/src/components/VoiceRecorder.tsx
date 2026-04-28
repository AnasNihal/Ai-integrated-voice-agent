"use client";

import { Mic, RotateCcw, Square } from "lucide-react";
import { motion } from "framer-motion";
import { useEffect } from "react";
import { useWebSpeech } from "@/hooks/useWebSpeech";
import { useVoiceRecorder } from "@/hooks/useVoiceRecorder";
import { TranscriptDisplay } from "./TranscriptDisplay";

type Props = {
  onTranscriptReady: (transcript: string) => void;
  onReset: () => void;
  inlineError: string | null;
};

function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const remaining = seconds % 60;
  return `${minutes}:${remaining.toString().padStart(2, "0")}`;
}

export function VoiceRecorder({ onTranscriptReady, onReset, inlineError }: Props) {
  const speech = useWebSpeech();
  const recorder = useVoiceRecorder();
  const isRecording = speech.isListening || recorder.isRecording;
  const isDone = Boolean(speech.transcript) && !isRecording;

  useEffect(() => {
    if (!isRecording && speech.transcript.trim()) {
      onTranscriptReady(speech.transcript);
    }
  }, [isRecording, onTranscriptReady, speech.transcript]);

  const start = async () => {
    onReset();
    speech.resetTranscript();
    recorder.resetRecording();
    await recorder.startRecording();
    speech.startListening();
  };

  const stop = () => {
    recorder.stopRecording();
    speech.stopListening();
  };

  const reset = () => {
    recorder.resetRecording();
    speech.resetTranscript();
    onReset();
  };

  return (
    <section className="mx-auto w-full max-w-4xl">
      {!speech.isSupported && (
        <div className="mb-5 rounded-lg border border-amber-300/30 bg-amber-300/10 p-4 text-sm text-amber-100">
          ⚠️ Please use Chrome or Edge for voice recording. Firefox does not support the free Speech API.{" "}
          <a className="font-semibold underline" href="https://www.google.com/chrome/" target="_blank" rel="noreferrer">
            Download Chrome (Free)
          </a>
        </div>
      )}

      <div className="glass rounded-lg p-6 text-center shadow-neon sm:p-8">
        {!isRecording && !isDone && (
          <div className="flex flex-col items-center gap-5">
            <motion.button
              whileTap={{ scale: 0.94 }}
              onClick={start}
              className="min-h-24 min-w-24 rounded-full bg-gradient-to-br from-neonPurple to-electricCyan p-7 shadow-cyan transition hover:scale-105"
              aria-label="Start recording"
            >
              <Mic className="h-10 w-10" />
            </motion.button>
            <div>
              <p className="text-xl font-bold">Click to start recording</p>
              <p className="mt-2 text-sm text-white/58">Works best in Chrome or Edge</p>
            </div>
          </div>
        )}

        {isRecording && (
          <div className="space-y-5">
            <div className="flex flex-col items-center gap-4">
              <button
                onClick={stop}
                className="min-h-24 min-w-24 animate-pulse rounded-full bg-red-500 p-7 shadow-[0_0_34px_rgba(239,68,68,0.55)]"
                aria-label="Stop recording"
              >
                <Square className="h-10 w-10 fill-white" />
              </button>
              <div className="font-orbitron text-3xl font-bold text-red-200">{formatTime(recorder.duration)}</div>
              <button onClick={stop} className="min-h-12 rounded-lg bg-white px-5 font-bold text-space transition hover:bg-white/90">
                Stop Recording
              </button>
            </div>
            <TranscriptDisplay transcript={speech.transcript} interimTranscript={speech.interimTranscript} isLive />
          </div>
        )}

        {isDone && (
          <div className="space-y-5">
            <TranscriptDisplay transcript={speech.transcript} />
            <p className="font-semibold text-emerald-200">✅ Got it! Now pick a voice below...</p>
            <button onClick={reset} className="inline-flex min-h-12 items-center gap-2 rounded-lg border border-white/15 px-4 font-semibold text-white/85 hover:bg-white/10">
              <RotateCcw className="h-4 w-4" />
              Record Again
            </button>
          </div>
        )}

        {(speech.error || recorder.error || inlineError) && <p className="mt-4 text-sm font-semibold text-rose-200">{inlineError || speech.error || recorder.error}</p>}
      </div>
    </section>
  );
}
