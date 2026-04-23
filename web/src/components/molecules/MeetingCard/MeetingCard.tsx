import {
  videocamOutline,
  peopleOutline,
  businessOutline,
  linkOutline,
  documentTextOutline,
  checkmarkCircleOutline,
} from 'ionicons/icons';
import { LiveBadge, StatusBadge } from '../../atoms/Badge/Badge';
import { IonIcon } from '../../atoms/IonIcon/IonIcon';
import type { Meeting, MeetingPlatform } from '../../../store/meetingsSlice';

interface MeetingCardProps {
  meeting: Meeting;
  onClick: (id: number) => void;
}

const platformLabel: Record<MeetingPlatform, string> = {
  GOOGLE_MEET: 'Google Meet',
  ZOOM: 'Zoom',
  TEAMS: 'Microsoft Teams',
  MICROSOFT_TEAMS: 'Microsoft Teams',
  IN_PERSON: 'In Person',
  OTHER: 'Meeting',
};

const platformIcon: Record<MeetingPlatform, string> = {
  GOOGLE_MEET: videocamOutline,
  ZOOM: videocamOutline,
  TEAMS: peopleOutline,
  MICROSOFT_TEAMS: peopleOutline,
  IN_PERSON: businessOutline,
  OTHER: linkOutline,
};

const platform = (p?: MeetingPlatform): MeetingPlatform => p ?? 'OTHER';

function formatTime(iso?: string) {
  if (!iso) return '';
  return new Date(iso).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function MeetingCard({ meeting, onClick }: MeetingCardProps) {
  return (
    <button
      className="card w-full text-left p-4 hover:bg-surface-elevated transition-colors group"
      onClick={() => onClick(meeting.id)}
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-2 min-w-0">
          <IonIcon icon={platformIcon[platform(meeting.platform)]} size={22} className="text-text-secondary flex-shrink-0" />
          <span className="text-text-primary font-semibold truncate">{meeting.title}</span>
        </div>
        {meeting.status === 'LIVE' ? <LiveBadge /> : <StatusBadge status={meeting.status} />}
      </div>

      <div className="flex items-center justify-between">
        <span className="text-xs text-text-muted">{platformLabel[platform(meeting.platform)]}</span>
        {meeting.startTime && (
          <span className="text-xs text-text-muted">{formatTime(meeting.startTime)}</span>
        )}
      </div>

      <div className="flex items-center gap-4 mt-3 pt-3 border-t border-border">
        <span className="flex items-center gap-1 text-xs text-text-secondary">
          <IonIcon icon={documentTextOutline} size={14} />
          <span>{meeting.transcriptCount}</span>
          <span className="text-text-muted">entries</span>
        </span>
        <span className="flex items-center gap-1 text-xs text-text-secondary">
          <IonIcon icon={checkmarkCircleOutline} size={14} />
          <span>{meeting.actionItemCount}</span>
          <span className="text-text-muted">actions</span>
        </span>
      </div>
    </button>
  );
}
