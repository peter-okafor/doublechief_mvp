import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../store';
import { setSelectedMeeting, updateMeeting } from '../store/meetingsSlice';
import { meetingService } from '../services/meetingService';
import { transcriptService } from '../services/transcriptService';
import { setTranscript } from '../store/meetingsSlice';
import { useActionItems } from '../hooks/useActionItems';
import { useTranscriptSocket } from '../hooks/useTranscriptSocket';
import { MeetingHeader } from '../components/organisms/MeetingHeader/MeetingHeader';
import { TranscriptFeed } from '../components/organisms/TranscriptFeed/TranscriptFeed';
import { ActionItemsList } from '../components/organisms/ActionItemsList/ActionItemsList';
import { TabBar } from '../components/molecules/TabBar/TabBar';
import { Spinner } from '../components/atoms/Spinner/Spinner';

type Tab = 'transcript' | 'actions';

const tabs = [
  { id: 'transcript', label: 'Transcript' },
  { id: 'actions', label: 'Action Items' },
];

export function MeetingDetailPage() {
  const { id } = useParams<{ id: string }>();
  const meetingId = Number(id);
  const dispatch = useDispatch();
  const [activeTab, setActiveTab] = useState<Tab>('transcript');
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState('');
  const [botLoading, setBotLoading] = useState(false);

  const meeting = useSelector((s: RootState) => s.meetings.selectedMeeting);
  const transcript = useSelector((s: RootState) => s.meetings.transcriptByMeeting[meetingId] ?? []);
  const { items, handleToggle, handleDelete, handleGenerate } = useActionItems(meetingId);

  useTranscriptSocket(meetingId, meeting?.status === 'LIVE');

  useEffect(() => {
    setLoading(true);
    setFetchError('');

    meetingService.getById(meetingId)
      .then(({ data }) => {
        dispatch(setSelectedMeeting(data));
        // Load transcript independently — a new meeting may have no entries yet
        transcriptService.getTranscript(meetingId)
          .then((res) => {
            const raw = res.data.content ?? res.data ?? [];
            dispatch(setTranscript({ meetingId, entries: Array.isArray(raw) ? raw : [] }));
          })
          .catch(() => {
            dispatch(setTranscript({ meetingId, entries: [] }));
          });
      })
      .catch((err) => {
        const msg = err?.response?.data?.message ?? 'Failed to load meeting.';
        setFetchError(msg);
      })
      .finally(() => setLoading(false));

    return () => { dispatch(setSelectedMeeting(null)); };
  }, [meetingId, dispatch]);

  const handleStartBot = async () => {
    setBotLoading(true);
    try {
      const { data } = await meetingService.startBot(meetingId);
      dispatch(updateMeeting(data));
    } finally { setBotLoading(false); }
  };

  const handleStopBot = async () => {
    setBotLoading(true);
    try {
      const { data } = await meetingService.stopBot(meetingId);
      dispatch(updateMeeting(data));
    } finally { setBotLoading(false); }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Spinner size="lg" />
      </div>
    );
  }

  if (fetchError) return <p className="text-error p-6">{fetchError}</p>;
  if (!meeting) return <p className="text-text-muted p-6">Meeting not found.</p>;

  return (
    <div className="flex flex-col h-full card overflow-hidden">
      <MeetingHeader
        meeting={meeting}
        onStartBot={handleStartBot}
        onStopBot={handleStopBot}
        botLoading={botLoading}
      />

      {meeting.status === 'LIVE' && !meeting.botActive && (
        <div className="bg-yellow-500/10 border-b border-yellow-500/20 px-4 py-2 text-xs text-yellow-400">
          Recording bot is not active. Click "Start Bot" to begin transcription.
        </div>
      )}

      <TabBar
        tabs={tabs}
        activeTab={activeTab}
        onTabChange={(id) => setActiveTab(id as Tab)}
      />

      <div className="flex-1 overflow-y-auto">
        {activeTab === 'transcript' ? (
          <TranscriptFeed entries={transcript} isLive={meeting.status === 'LIVE'} />
        ) : (
          <ActionItemsList
            items={items}
            onToggle={handleToggle}
            onDelete={handleDelete}
            onGenerate={handleGenerate}
          />
        )}
      </div>
    </div>
  );
}
