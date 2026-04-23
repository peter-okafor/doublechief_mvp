import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export type MeetingPlatform = 'GOOGLE_MEET' | 'ZOOM' | 'MICROSOFT_TEAMS' | 'TEAMS' | 'IN_PERSON' | 'OTHER';
export type MeetingStatus = 'UPCOMING' | 'LIVE' | 'COMPLETED' | 'CANCELLED';

export interface Meeting {
  id: number;
  title: string;
  description?: string;
  platform?: MeetingPlatform;
  meetingUrl?: string;
  startTime?: string;
  endTime?: string;
  status: MeetingStatus;
  botActive: boolean;
  vexaBotId?: string;
  transcriptCount: number;
  actionItemCount: number;
  createdAt: string;
}

export interface TranscriptEntry {
  id: number;
  speaker: string;
  content: string;
  timestamp: string;
}

interface MeetingsState {
  meetings: Meeting[];
  selectedMeeting: Meeting | null;
  transcriptByMeeting: Record<number, TranscriptEntry[]>;
  loading: boolean;
  error: string | null;
}

const initialState: MeetingsState = {
  meetings: [],
  selectedMeeting: null,
  transcriptByMeeting: {},
  loading: false,
  error: null,
};

const meetingsSlice = createSlice({
  name: 'meetings',
  initialState,
  reducers: {
    setMeetings(state, action: PayloadAction<Meeting[]>) {
      state.meetings = action.payload;
    },
    addMeeting(state, action: PayloadAction<Meeting>) {
      state.meetings.unshift(action.payload);
    },
    updateMeeting(state, action: PayloadAction<Meeting>) {
      const idx = state.meetings.findIndex(m => m.id === action.payload.id);
      if (idx !== -1) state.meetings[idx] = action.payload;
      if (state.selectedMeeting?.id === action.payload.id) state.selectedMeeting = action.payload;
    },
    removeMeeting(state, action: PayloadAction<number>) {
      state.meetings = state.meetings.filter(m => m.id !== action.payload);
    },
    setSelectedMeeting(state, action: PayloadAction<Meeting | null>) {
      state.selectedMeeting = action.payload;
    },
    setTranscript(state, action: PayloadAction<{ meetingId: number; entries: TranscriptEntry[] }>) {
      state.transcriptByMeeting[action.payload.meetingId] = action.payload.entries;
    },
    addTranscriptEntry(state, action: PayloadAction<{ meetingId: number; entry: TranscriptEntry }>) {
      const { meetingId, entry } = action.payload;
      if (!state.transcriptByMeeting[meetingId]) {
        state.transcriptByMeeting[meetingId] = [];
      }
      state.transcriptByMeeting[meetingId].push(entry);
    },
    setMeetingStatus(state, action: PayloadAction<{ id: number; status: MeetingStatus }>) {
      const { id, status } = action.payload;
      const idx = state.meetings.findIndex(m => m.id === id);
      if (idx !== -1) {
        state.meetings[idx].status = status;
        if (status !== 'LIVE') state.meetings[idx].botActive = false;
      }
      if (state.selectedMeeting?.id === id) {
        state.selectedMeeting.status = status;
        if (status !== 'LIVE') state.selectedMeeting.botActive = false;
      }
    },
    setLoading(state, action: PayloadAction<boolean>) {
      state.loading = action.payload;
    },
    setError(state, action: PayloadAction<string | null>) {
      state.error = action.payload;
    },
  },
});

export const {
  setMeetings, addMeeting, updateMeeting, removeMeeting, setSelectedMeeting,
  setTranscript, addTranscriptEntry, setMeetingStatus, setLoading, setError,
} = meetingsSlice.actions;
export default meetingsSlice.reducer;
