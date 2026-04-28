"use client";

import { Download, Pause, Play, RotateCcw, Mic } from "lucide-react";
import { motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import WaveSurfer from "wavesurfer.js";
import type { Voice } from "@/lib/voices";

type Props = {
  voice: Voice;
  audioUrl: string;
  transcript: string;
  onTryAnother: () => void;
  onRecordAgain: () => void;
};

function filenameFor(voice: Voice, transcript: string) {
  const firstWord = transcript.trim().split(/\s+/)[0]?.replace(/[^a-z0-9]/gi, "").toLowerCase() || "voice";
  return `${voice.name.replace(/\s+/g, "_")}_${firstWord}.mp3`;
}

export function AudioPlayer({ voice, audioUrl, transcript, onTryAnother, onRecordAgain }: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const waveRef = useRef<WaveSurfer | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const downloadName = useMemo(() => filenameFor(voice, transcript), [voice, transcript]);

  useEffect(() => {
    if (!containerRef.current) return undefined;

    const wave = WaveSurfer.create({
      container: containerRef.current,
      waveColor: "rgba(255,255,255,0.35)",
      progressColor: "#22d3ee",
      cursorColor: "#f472b6",
      barWidth: 3,
      barGap: 2,
      height: 86,
      normalize: true,
      url: audioUrl,
    });

    wave.on("play", () => setIsPlaying(true));
    wave.on("pause", () => setIsPlaying(false));
    wave.on("finish", () => setIsPlaying(false));
    waveRef.current = wave;

    return () => {
      wave.destroy();
      waveRef.current = null;
    };
  }, [audioUrl]);

  return (
    <motion.section
      initial={{ opacity: 0, y: 80 }}
      animate={{ opacity: 1, y: 0 }}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-space/92 px-4 py-4 shadow-[0_-20px_55px_rgba(0,0,0,0.5)] backdrop-blur-xl"
    >
      <div className="mx-auto grid max-w-6xl gap-4 md:grid-cols-[220px_1fr_290px] md:items-center">
        <div className="flex items-center gap-4">
          <div className="text-5xl">{voice.emoji}</div>
          <div>
            <p className="text-sm text-white/55">Your voice as</p>
            <h2 className="font-orbitron text-xl font-black text-white">{voice.name}</h2>
          </div>
        </div>
        <div className="rounded-lg border border-white/10 bg-white/5 p-3">
          <div ref={containerRef} />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => waveRef.current?.playPause()}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-electricCyan px-3 font-bold text-space"
          >
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {isPlaying ? "Pause" : "Play"}
          </button>
          <a
            href={audioUrl}
            download={downloadName}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-white px-3 font-bold text-space"
          >
            <Download className="h-4 w-4" />
            MP3
          </a>
          <button onClick={onTryAnother} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-white/15 px-3 font-bold text-white hover:bg-white/10">
            <RotateCcw className="h-4 w-4" />
            Try Another
          </button>
          <button onClick={onRecordAgain} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-white/15 px-3 font-bold text-white hover:bg-white/10">
            <Mic className="h-4 w-4" />
            Record
          </button>
        </div>
      </div>
    </motion.section>
  );
}
