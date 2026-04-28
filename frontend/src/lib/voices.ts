export type VoiceCategory = "Fantasy" | "Elderly" | "Robot" | "Cartoon" | "Funny" | "Historical" | "Nature";

export type Voice = {
  id: string;
  name: string;
  emoji: string;
  description: string;
  category: VoiceCategory;
  preview_text: string;
};

export const categories = ["All", "Fantasy", "Elderly", "Robot", "Cartoon", "Funny", "Historical", "Nature"] as const;

export const categoryColors: Record<VoiceCategory, string> = {
  Fantasy: "bg-neonPurple",
  Elderly: "bg-amber-300",
  Robot: "bg-electricCyan",
  Cartoon: "bg-lime-300",
  Funny: "bg-hotPink",
  Historical: "bg-orange-300",
  Nature: "bg-emerald-300",
};
