interface TranscriptEntry {
  id: number;
  speaker: string;
  content: string;
  timestamp: string;
}

interface TranscriptBubbleProps {
  entry: TranscriptEntry;
}

// Generate consistent color from speaker name
function speakerColor(name: string): string {
  const colors = [
    'text-purple-400',
    'text-cyan-400',
    'text-emerald-400',
    'text-amber-400',
    'text-rose-400',
    'text-sky-400',
    'text-indigo-400',
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  }
  return colors[hash % colors.length];
}

export function TranscriptBubble({ entry }: TranscriptBubbleProps) {
  return (
    <div className="flex gap-3 py-2">
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2 mb-0.5">
          <span className={`text-xs font-bold ${speakerColor(entry.speaker)}`}>{entry.speaker}</span>
          <span className="text-xs text-text-muted font-mono">{entry.timestamp}</span>
        </div>
        <p className="text-sm text-text-primary leading-relaxed">{entry.content}</p>
      </div>
    </div>
  );
}
