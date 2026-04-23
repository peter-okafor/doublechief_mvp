type MeetingStatus = 'LIVE' | 'UPCOMING' | 'COMPLETED' | 'CANCELLED';
type Priority = 'HIGH' | 'MEDIUM' | 'LOW';

export function LiveBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-live/10 border border-live/30">
      <span className="relative flex h-2 w-2">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-live opacity-75" />
        <span className="relative inline-flex rounded-full h-2 w-2 bg-live" />
      </span>
      <span className="text-live text-xs font-bold tracking-wide">LIVE</span>
    </span>
  );
}

const statusStyles: Record<MeetingStatus, { text: string; bg: string; border: string }> = {
  LIVE: { text: 'text-live', bg: 'bg-live/10', border: 'border-live/30' },
  UPCOMING: { text: 'text-secondary', bg: 'bg-secondary/10', border: 'border-secondary/30' },
  COMPLETED: { text: 'text-text-muted', bg: 'bg-surface-elevated', border: 'border-border' },
  CANCELLED: { text: 'text-text-muted', bg: 'bg-surface-elevated', border: 'border-border' },
};

export function StatusBadge({ status }: { status: MeetingStatus }) {
  const s = statusStyles[status];
  return (
    <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold ${s.text} ${s.bg} border ${s.border}`}>
      {status}
    </span>
  );
}

const priorityStyles: Record<Priority, { text: string; bg: string; border: string }> = {
  HIGH: { text: 'text-error', bg: 'bg-error/10', border: 'border-error/30' },
  MEDIUM: { text: 'text-warning', bg: 'bg-warning/10', border: 'border-warning/30' },
  LOW: { text: 'text-text-muted', bg: 'bg-surface-elevated', border: 'border-border' },
};

export function PriorityBadge({ priority }: { priority: Priority }) {
  const s = priorityStyles[priority];
  return (
    <span className={`inline-block px-2 py-0.5 rounded text-xs font-semibold ${s.text} ${s.bg} border ${s.border}`}>
      {priority}
    </span>
  );
}
