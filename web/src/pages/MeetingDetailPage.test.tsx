import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../store/authSlice';
import meetingsReducer from '../store/meetingsSlice';
import actionItemsReducer from '../store/actionItemsSlice';
import { MeetingDetailPage } from './MeetingDetailPage';

vi.mock('../services/meetingService', () => ({
  meetingService: {
    getById: vi.fn().mockResolvedValue({
      data: { id: 1, title: 'Team Sync', status: 'LIVE', platform: 'GOOGLE_MEET', botActive: true, transcriptCount: 0, actionItemCount: 0, createdAt: '' },
    }),
    startBot: vi.fn(),
    stopBot: vi.fn(),
  },
}));

vi.mock('../services/transcriptService', () => ({
  transcriptService: { getTranscript: vi.fn().mockResolvedValue({ data: { content: [] } }) },
  TranscriptWebSocket: vi.fn().mockImplementation(() => ({ connect: vi.fn(), disconnect: vi.fn() })),
}));

vi.mock('../services/actionItemService', () => ({
  actionItemService: {
    getByMeeting: vi.fn().mockResolvedValue({ data: [] }),
    generate: vi.fn().mockResolvedValue({ data: [] }),
    toggle: vi.fn(),
    delete: vi.fn(),
  },
}));

function renderPage(id = '1') {
  const store = configureStore({
    reducer: { auth: authReducer, meetings: meetingsReducer, actionItems: actionItemsReducer },
    preloadedState: {
      auth: { accessToken: 'tok', refreshToken: 'ref', user: { id: 1, email: 'a@b.com', firstName: 'A', lastName: 'B', googleCalendarConnected: false } },
    },
  });
  return render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[`/meetings/${id}`]}>
        <Routes>
          <Route path="/meetings/:id" element={<MeetingDetailPage />} />
        </Routes>
      </MemoryRouter>
    </Provider>,
  );
}

describe('MeetingDetailPage', () => {
  it('shows loading state initially', () => {
    renderPage();
    expect(screen.getByTestId('spinner')).toBeInTheDocument();
  });

  it('renders meeting title after load', async () => {
    renderPage();
    await waitFor(() => expect(screen.getByText('Team Sync')).toBeInTheDocument());
  });

  it('renders Transcript and Action Items tabs', async () => {
    renderPage();
    await waitFor(() => expect(screen.getByText('Transcript')).toBeInTheDocument());
    expect(screen.getByText('Action Items')).toBeInTheDocument();
  });

  it('switches to Action Items tab on click', async () => {
    renderPage();
    await waitFor(() => screen.getByText('Action Items'));
    await userEvent.click(screen.getByText('Action Items'));
    expect(screen.getByRole('tab', { name: 'Action Items' })).toHaveAttribute('aria-selected', 'true');
  });
});
