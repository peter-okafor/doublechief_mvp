import { calendarOutline } from 'ionicons/icons';
import { Button } from '../../atoms/Button/Button';
import { IonIcon } from '../../atoms/IonIcon/IonIcon';

interface CalendarEvent {
  id: string;
  summary: string;
  start: string;
  end: string;
  meetLink?: string;
}

interface CalendarEventsListProps {
  events: CalendarEvent[];
  onJoin: (event: CalendarEvent) => void;
}

function formatEventDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
}

function formatEventTime(iso: string) {
  return new Date(iso).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

function groupByDate(events: CalendarEvent[]): Record<string, CalendarEvent[]> {
  return events.reduce((acc, event) => {
    const date = formatEventDate(event.start);
    return { ...acc, [date]: [...(acc[date] ?? []), event] };
  }, {} as Record<string, CalendarEvent[]>);
}

export function CalendarEventsList({ events, onJoin }: CalendarEventsListProps) {
  if (events.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <IonIcon icon={calendarOutline} size={40} className="text-text-muted mb-3" />
        <p className="text-text-muted text-sm">No upcoming events</p>
      </div>
    );
  }

  const grouped = groupByDate(events);

  return (
    <div className="flex flex-col gap-6">
      {Object.entries(grouped).map(([date, dayEvents]) => (
        <div key={date}>
          <h3 className="text-xs font-bold text-text-muted uppercase tracking-wider px-1 mb-2">{date}</h3>
          <div className="flex flex-col gap-2">
            {dayEvents.map((event) => (
              <div key={event.id} className="card flex items-center gap-3 p-3">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-text-primary truncate">{event.summary}</p>
                  <p className="text-xs text-text-muted mt-0.5">
                    {formatEventTime(event.start)} – {formatEventTime(event.end)}
                  </p>
                </div>
                {event.meetLink && (
                  <Button variant="ghost" className="text-xs px-3 py-1.5 flex-shrink-0" onClick={() => onJoin(event)}>
                    Join
                  </Button>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
