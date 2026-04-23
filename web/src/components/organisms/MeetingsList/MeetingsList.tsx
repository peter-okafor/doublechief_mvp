import { MeetingCard } from '../../molecules/MeetingCard/MeetingCard';
import type { Meeting, MeetingStatus } from '../../../store/meetingsSlice';

interface MeetingsListProps {
  meetings: Meeting[];
  onMeetingClick: (id: number) => void;
  filterStatus?: MeetingStatus;
  emptyMessage?: string;
}

export function MeetingsList({ meetings, onMeetingClick, filterStatus, emptyMessage }: MeetingsListProps) {
  const displayed = filterStatus
    ? meetings.filter((m) => m.status === filterStatus)
    : meetings;

  if (displayed.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <span className="text-4xl mb-3">📭</span>
        <p className="text-text-muted text-sm">{emptyMessage ?? 'No meetings found'}</p>
      </div>
    );
  }

  return (
    <div className="grid gap-3 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
      {displayed.map((meeting) => (
        <MeetingCard key={meeting.id} meeting={meeting} onClick={onMeetingClick} />
      ))}
    </div>
  );
}
