import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface ActionItem {
  id: number;
  meetingId: number;
  meetingTitle: string;
  title: string;
  description?: string;
  assignee?: string;
  dueDate?: string;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  completed: boolean;
  completedAt?: string;
  createdAt: string;
}

interface ActionItemsState {
  itemsByMeeting: Record<number, ActionItem[]>;
  pendingItems: ActionItem[];
  pendingCount: number;
}

const initialState: ActionItemsState = {
  itemsByMeeting: {},
  pendingItems: [],
  pendingCount: 0,
};

const actionItemsSlice = createSlice({
  name: 'actionItems',
  initialState,
  reducers: {
    setMeetingItems(state, action: PayloadAction<{ meetingId: number; items: ActionItem[] }>) {
      state.itemsByMeeting[action.payload.meetingId] = action.payload.items;
    },
    addItem(state, action: PayloadAction<ActionItem>) {
      const { meetingId } = action.payload;
      if (!state.itemsByMeeting[meetingId]) state.itemsByMeeting[meetingId] = [];
      state.itemsByMeeting[meetingId].push(action.payload);
    },
    updateItem(state, action: PayloadAction<ActionItem>) {
      const { meetingId, id } = action.payload;
      if (state.itemsByMeeting[meetingId]) {
        const index = state.itemsByMeeting[meetingId].findIndex(i => i.id === id);
        if (index !== -1) state.itemsByMeeting[meetingId][index] = action.payload;
      }
    },
    removeItem(state, action: PayloadAction<{ meetingId: number; itemId: number }>) {
      const { meetingId, itemId } = action.payload;
      if (state.itemsByMeeting[meetingId]) {
        state.itemsByMeeting[meetingId] = state.itemsByMeeting[meetingId].filter(i => i.id !== itemId);
      }
    },
    setPendingItems(state, action: PayloadAction<ActionItem[]>) {
      state.pendingItems = action.payload;
      state.pendingCount = action.payload.length;
    },
    setPendingCount(state, action: PayloadAction<number>) {
      state.pendingCount = action.payload;
    },
  },
});

export const { setMeetingItems, addItem, updateItem, removeItem, setPendingItems, setPendingCount } = actionItemsSlice.actions;
export default actionItemsSlice.reducer;
