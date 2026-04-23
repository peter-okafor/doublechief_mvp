import { LiveBadge, StatusBadge } from '../../atoms/Badge/Badge';
import { BotControlButton } from '../../molecules/BotControlButton/BotControlButton';
import type { MeetingStatus, MeetingPlatform } from '../../../store/meetingsSlice';

const platformLabel: Record<MeetingPlatform, string> = {
  GOOGLE_MEET: 'Google Meet',
  ZOOM: 'Zoom',
  TEAMS: 'Microsoft Teams',
  MICROSOFT_TEAMS: 'Microsoft Teams',
  IN_PERSON: 'In Person',
  OTHER: 'Meeting',
};

interface MeetingHeaderProps {
  meeting: {
    id: number;
    title: string;
    status: MeetingStatus;
    platform?: MeetingPlatform;
    botActive: boolean;
  };
  onStartBot: () => void;
  onStopBot: () => void;
  botLoading?: boolean;
}

export function MeetingHeader({ meeting, onStartBot, onStopBot, botLoading }: MeetingHeaderProps) {
  return (
    <div className="flex items-start gap-4 p-4 border-b border-border">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap mb-1">
          <h1 className="text-lg font-bold text-text-primary truncate">{meeting.title}</h1>
          {meeting.status === 'LIVE' ? <LiveBadge /> : <StatusBadge status={meeting.status} />}
        </div>
        <p className="text-xs text-text-muted">{platformLabel[meeting.platform ?? 'OTHER']}</p>
      </div>
      <BotControlButton
        botActive={meeting.botActive}
        onStart={onStartBot}
        onStop={onStopBot}
        loading={botLoading}
      />
    </div>
  );
}
