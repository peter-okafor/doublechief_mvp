import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../store';
import { useMeetings } from '../hooks/useMeetings';
import { meetingService } from '../services/meetingService';
import { addMeeting } from '../store/meetingsSlice';
import { MeetingsList } from '../components/organisms/MeetingsList/MeetingsList';
import { JoinNowModal } from '../components/molecules/JoinNowModal/JoinNowModal';
import { LiveBadge } from '../components/atoms/Badge/Badge';
import { Button } from '../components/atoms/Button/Button';

export function HomePage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector((s: RootState) => s.auth.user);
  const [joinOpen, setJoinOpen] = useState(false);
  const [joining, setJoining] = useState(false);
  const [joinError, setJoinError] = useState('');
  const { meetings, live } = useMeetings();

  const today = new Date().toDateString();
  const todaysMeetings = meetings.filter((m) => {
    if (!m.startTime) return false;
    return new Date(m.startTime).toDateString() === today;
  });

  const handleJoin = async (data: { meetingUrl: string; title?: string }) => {
    setJoining(true);
    setJoinError('');
    try {
      const res = await meetingService.joinNow(data);
      dispatch(addMeeting(res.data));
      setJoinOpen(false);
      navigate(`/meetings/${res.data.id}`);
    } catch {
      setJoinError('Failed to start the recording bot. Please try again.');
    } finally {
      setJoining(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 max-w-4xl">
      {/* Welcome */}
      <div className="card p-6">
        <h2 className="text-2xl font-bold text-text-primary mb-1">
          Welcome back, {user?.firstName} 👋
        </h2>
        <p className="text-text-muted text-sm mb-5">
          Record any meeting and get AI-powered transcripts + action items.
        </p>
        <Button onClick={() => setJoinOpen(true)} className="text-sm">
          ⚡ Join a Meeting Now
        </Button>
      </div>

      {/* Live meetings banner */}
      {live.length > 0 && (
        <div className="bg-live/5 border border-live/20 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-3">
            <LiveBadge />
            <span className="text-sm font-semibold text-text-primary">
              {live.length} meeting{live.length > 1 ? 's' : ''} in progress
            </span>
          </div>
          <div className="flex flex-col gap-2">
            {live.map((m) => (
              <button
                key={m.id}
                onClick={() => navigate(`/meetings/${m.id}`)}
                className="text-left text-sm text-live hover:text-emerald-300 transition-colors"
              >
                → {m.title}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Today's meetings */}
      <div>
        <h3 className="text-sm font-bold text-text-muted uppercase tracking-wider mb-3">
          Today's Meetings
        </h3>
        <MeetingsList
          meetings={todaysMeetings}
          onMeetingClick={(id) => navigate(`/meetings/${id}`)}
          emptyMessage="No meetings scheduled for today"
        />
      </div>

      {joinOpen && (
        <JoinNowModal
          onJoin={handleJoin}
          onClose={() => { setJoinOpen(false); setJoinError(''); }}
          loading={joining}
          serverError={joinError}
        />
      )}
    </div>
  );
}
