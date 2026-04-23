import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import { Sidebar } from '../organisms/Sidebar/Sidebar';
import { TopBar } from '../organisms/TopBar/TopBar';
import { JoinNowModal } from '../molecules/JoinNowModal/JoinNowModal';
import { RootState } from '../../store';
import { meetingService } from '../../services/meetingService';
import { addMeeting } from '../../store/meetingsSlice';
import { useDispatch } from 'react-redux';

const PAGE_TITLES: Record<string, string> = {
  '/': 'Home',
  '/meetings': 'Meetings',
  '/calendar': 'Calendar',
  '/settings': 'Settings',
};

export function DashboardLayout() {
  const [joinModalOpen, setJoinModalOpen] = useState(false);
  const [joining, setJoining] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const pendingCount = useSelector((s: RootState) => s.actionItems.pendingCount);

  const title = PAGE_TITLES[location.pathname] ?? 'DoubleChief';

  const handleJoin = async (data: { meetingUrl: string; title?: string }) => {
    setJoining(true);
    try {
      const res = await meetingService.joinNow(data);
      dispatch(addMeeting(res.data));
      setJoinModalOpen(false);
      navigate(`/meetings/${res.data.id}`);
    } catch {
      // error handled by interceptor
    } finally {
      setJoining(false);
    }
  };

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <Sidebar />

      <div className="flex flex-col flex-1 overflow-hidden">
        <TopBar
          title={title}
          onJoinNow={() => setJoinModalOpen(true)}
          pendingActionItems={pendingCount}
        />
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>

      {joinModalOpen && (
        <JoinNowModal
          onJoin={handleJoin}
          onClose={() => setJoinModalOpen(false)}
          loading={joining}
        />
      )}
    </div>
  );
}
