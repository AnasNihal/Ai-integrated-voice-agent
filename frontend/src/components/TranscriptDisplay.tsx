import { CheckCircle2 } from "lucide-react";

type Props = {
  transcript: string;
  interimTranscript?: string;
  isLive?: boolean;
};

export function TranscriptDisplay({ transcript, interimTranscript = "", isLive = false }: Props) {
  return (
    <div className="glass rounded-lg p-5 text-left shadow-neon">
      <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-electricCyan">
        <CheckCircle2 className="h-4 w-4" />
        {isLive ? "Live transcript" : "Confirmed transcript"}
      </div>
      <p className="min-h-12 text-base leading-7 text-white">
        {transcript || <span className="text-white/45">Start speaking and your words will appear here.</span>}
        {interimTranscript && <span className="text-white/45"> {interimTranscript}</span>}
      </p>
    </div>
  );
}
