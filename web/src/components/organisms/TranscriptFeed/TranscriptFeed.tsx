import { useEffect, useRef } from 'react';
import { micOutline } from 'ionicons/icons';
import { TranscriptBubble } from '../../molecules/TranscriptBubble/TranscriptBubble';
import { LiveBadge } from '../../atoms/Badge/Badge';
import { IonIcon } from '../../atoms/IonIcon/IonIcon';

interface TranscriptEntry {
  id: number;
  speaker: string;
  content: string;
  timestamp: string;
}

interface TranscriptFeedProps {
  entries: TranscriptEntry[];
  isLive?: boolean;
}

export function TranscriptFeed({ entries, isLive }: TranscriptFeedProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [entries.length]);

  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <IonIcon icon={micOutline} size={40} className="text-text-muted mb-3" />
        <p className="text-text-muted text-sm">
          {isLive ? 'Waiting for transcript...' : 'No transcript available'}
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      {isLive && (
        <div className="flex items-center gap-2 px-4 py-2 border-b border-border">
          <LiveBadge />
          <span className="text-xs text-text-muted">Transcribing in real-time</span>
        </div>
      )}
      <div className="flex flex-col divide-y divide-border px-4">
        {entries.map((entry) => (
          <TranscriptBubble key={entry.id} entry={entry} />
        ))}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
