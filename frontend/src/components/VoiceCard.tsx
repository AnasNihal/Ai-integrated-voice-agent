"use client";

import { Check, Loader2, Play, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import type { Voice } from "@/lib/voices";
import { categoryColors } from "@/lib/voices";

type Props = {
  voice: Voice;
  canTransform: boolean;
  isActive: boolean;
  isDisabled: boolean;
  isGenerated: boolean;
  onPreview: (voice: Voice) => void;
  onTransform: (voice: Voice) => void;
};

export function VoiceCard({ voice, canTransform, isActive, isDisabled, isGenerated, onPreview, onTransform }: Props) {
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.03 }}
      className="glass group flex min-h-[276px] flex-col rounded-lg p-5 shadow-neon transition hover:border-electricCyan/50"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="text-5xl transition group-hover:animate-bounce">{voice.emoji}</div>
        <span className="inline-flex items-center gap-2 rounded-full bg-white/8 px-3 py-1 text-xs font-bold text-white/80">
          <span className={`h-2 w-2 rounded-full ${categoryColors[voice.category]}`} />
          {voice.category}
        </span>
      </div>
      <h3 className="mt-5 text-lg font-extrabold text-white">{voice.name}</h3>
      <p className="mt-2 flex-1 text-sm leading-6 text-white/58">{voice.description}</p>
      {isActive && (
        <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-electricCyan">
          <Loader2 className="h-4 w-4 animate-spin" />
          Crafting your voice... ✨
        </div>
      )}
      {isGenerated && !isActive && (
        <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-emerald-200">
          <Check className="h-4 w-4" />
          Generated
        </div>
      )}
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => onPreview(voice)}
          className="inline-flex min-h-[60px] items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/8 px-3 text-sm font-bold text-white transition hover:border-electricCyan/70 hover:bg-electricCyan/15"
        >
          <Play className="h-4 w-4" />
          Preview
        </button>
        <button
          onClick={() => onTransform(voice)}
          disabled={!canTransform || isDisabled}
          className="inline-flex min-h-[60px] items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-neonPurple to-hotPink px-3 text-sm font-bold text-white transition enabled:hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {isActive ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
          Transform
        </button>
      </div>
    </motion.article>
  );
}
