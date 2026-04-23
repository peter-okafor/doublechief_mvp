import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../store';
import { setMeetings } from '../store/meetingsSlice';
import { meetingService } from '../services/meetingService';

export function useMeetings() {
  const dispatch = useDispatch();
  const meetings = useSelector((s: RootState) => s.meetings.meetings);

  useEffect(() => {
    meetingService.list().then(({ data }) => {
      dispatch(setMeetings(Array.isArray(data) ? data : data.content ?? []));
    }).catch(() => {});
  }, [dispatch]);

  const live = meetings.filter((m) => m.status === 'LIVE');
  const upcoming = meetings.filter((m) => m.status === 'UPCOMING');
  const completed = meetings.filter((m) => m.status === 'COMPLETED');

  return { meetings, live, upcoming, completed };
}
