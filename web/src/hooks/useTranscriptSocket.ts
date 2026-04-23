import { useEffect, useRef } from 'react';
import { useDispatch } from 'react-redux';
import { TranscriptWebSocket } from '../services/transcriptService';
import { addTranscriptEntry, setMeetingStatus } from '../store/meetingsSlice';

export function useTranscriptSocket(meetingId: number, isLive: boolean) {
  const dispatch = useDispatch();
  const wsRef = useRef<TranscriptWebSocket | null>(null);

  useEffect(() => {
    if (!isLive) return;

    const ws = new TranscriptWebSocket(meetingId, (message) => {
      if (message.type === 'meeting_status_change') {
        dispatch(setMeetingStatus({ id: meetingId, status: message.status }));
      } else {
        dispatch(addTranscriptEntry({ meetingId, entry: message }));
      }
    });
    ws.connect();
    wsRef.current = ws;

    return () => {
      ws.disconnect();
      wsRef.current = null;
    };
  }, [meetingId, isLive, dispatch]);
}
