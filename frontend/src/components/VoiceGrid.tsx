"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useRef, useState } from "react";
import type { Voice } from "@/lib/voices";
import { categories, categoryColors, VoiceCategory } from "@/lib/voices";
import { previewUrl } from "@/lib/api";
import { VoiceCard } from "./VoiceCard";

type CategoryTab = (typeof categories)[number];

type Props = {
  voices: Voice[];
  transcript: string;
  activeVoiceId: string | null;
  generatedVoiceId: string | null;
  onTransform: (voice: Voice) => void;
};

export function VoiceGrid({ voices, transcript, activeVoiceId, generatedVoiceId, onTransform }: Props) {
  const [category, setCategory] = useState<CategoryTab>("All");
  const previewRef = useRef<HTMLAudioElement | null>(null);

  const filteredVoices = useMemo(() => {
    if (category === "All") return voices;
    return voices.filter((voice) => voice.category === category);
  }, [category, voices]);

  const playPreview = (voice: Voice) => {
    previewRef.current?.pause();
    const audio = new Audio(previewUrl(voice.id));
    previewRef.current = audio;
    audio.play().catch(() => undefined);
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto mt-12 w-full max-w-7xl"
    >
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="font-orbitron text-2xl font-black text-white sm:text-3xl">Choose Your Voice Character</h2>
          <p className="mt-2 text-sm text-white/58">Preview any character, then transform your transcript.</p>
        </div>
      </div>

      <div className="mb-7 flex gap-2 overflow-x-auto pb-2">
        {categories.map((tab) => {
          const dotClass = tab === "All" ? "bg-white" : categoryColors[tab as VoiceCategory];
          return (
            <button
              key={tab}
              onClick={() => setCategory(tab)}
              className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-bold transition ${
                category === tab ? "border-electricCyan bg-electricCyan/15 text-white" : "border-white/10 bg-white/5 text-white/65 hover:bg-white/10"
              }`}
            >
              <span className={`h-2 w-2 rounded-full ${dotClass}`} />
              {tab}
            </button>
          );
        })}
      </div>

      <motion.div layout className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
        <AnimatePresence>
          {filteredVoices.map((voice) => (
            <VoiceCard
              key={voice.id}
              voice={voice}
              canTransform={transcript.trim().length > 1}
              isActive={activeVoiceId === voice.id}
              isDisabled={Boolean(activeVoiceId) && activeVoiceId !== voice.id}
              isGenerated={generatedVoiceId === voice.id}
              onPreview={playPreview}
              onTransform={onTransform}
            />
          ))}
        </AnimatePresence>
      </motion.div>
    </motion.section>
  );
}
