import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface Meeting {
  id: number;
  title: string;
  description?: string;
  platform?: string;
  meetingUrl?: string;
  startTime?: string;
  endTime?: string;
  status: 'UPCOMING' | 'LIVE' | 'COMPLETED' | 'CANCELLED';
  botActive: boolean;
  vexaBotId?: string;
  transcriptCount: number;
  actionItemCount: number;
  createdAt: string;
}

interface MeetingsState {
  meetings: Meeting[];
  selectedMeeting: Meeting | null;
  loading: boolean;
  error: string | null;
}

const initialState: MeetingsState = {
  meetings: [],
  selectedMeeting: null,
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
      const index = state.meetings.findIndex(m => m.id === action.payload.id);
      if (index !== -1) state.meetings[index] = action.payload;
      if (state.selectedMeeting?.id === action.payload.id) {
        state.selectedMeeting = action.payload;
      }
    },
    removeMeeting(state, action: PayloadAction<number>) {
      state.meetings = state.meetings.filter(m => m.id !== action.payload);
    },
    setSelectedMeeting(state, action: PayloadAction<Meeting | null>) {
      state.selectedMeeting = action.payload;
    },
    setLoading(state, action: PayloadAction<boolean>) {
      state.loading = action.payload;
    },
    setError(state, action: PayloadAction<string | null>) {
      state.error = action.payload;
    },
  },
});

export const { setMeetings, addMeeting, updateMeeting, removeMeeting, setSelectedMeeting, setLoading, setError } = meetingsSlice.actions;
export default meetingsSlice.reducer;
