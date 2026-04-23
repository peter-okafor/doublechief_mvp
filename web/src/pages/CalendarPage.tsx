import { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { calendarService } from '../services/calendarService';
import { meetingService } from '../services/meetingService';
import { addMeeting } from '../store/meetingsSlice';
import { useNavigate } from 'react-router-dom';
import { CalendarEventsList } from '../components/organisms/CalendarEventsList/CalendarEventsList';
import { Button } from '../components/atoms/Button/Button';
import { Spinner } from '../components/atoms/Spinner/Spinner';

interface CalendarEvent {
  id: string;
  summary: string;
  start: string;
  end: string;
  meetLink?: string;
}

export function CalendarPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [connected, setConnected] = useState(false);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [connecting, setConnecting] = useState(false);

  useEffect(() => {
    calendarService.getStatus().then(({ data }) => {
      setConnected(data.connected);
      if (data.connected) {
        return calendarService.getEvents().then(({ data: ev }) => setEvents(ev));
      }
    }).finally(() => setLoading(false));
  }, []);

  const handleConnect = async () => {
    setConnecting(true);
    try {
      const { data } = await calendarService.getAuthUrl();
      window.location.href = data.url;
    } finally { setConnecting(false); }
  };

  const handleJoin = async (event: CalendarEvent) => {
    if (!event.meetLink) return;
    const res = await meetingService.joinNow({ meetingUrl: event.meetLink, title: event.summary });
    dispatch(addMeeting(res.data));
    navigate(`/meetings/${res.data.id}`);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!connected) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center max-w-sm mx-auto">
        <span className="text-5xl mb-4">📅</span>
        <h2 className="text-xl font-bold text-text-primary mb-2">Connect Google Calendar</h2>
        <p className="text-text-muted text-sm mb-6">
          Sync your calendar to see upcoming meetings and join them with one click.
        </p>
        <Button loading={connecting} onClick={handleConnect} className="px-6">
          Connect Google Calendar
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl">
      <CalendarEventsList events={events} onJoin={handleJoin} />
    </div>
  );
}
