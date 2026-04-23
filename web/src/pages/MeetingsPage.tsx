import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMeetings } from '../hooks/useMeetings';
import { TabBar } from '../components/molecules/TabBar/TabBar';
import { MeetingsList } from '../components/organisms/MeetingsList/MeetingsList';

type Tab = 'LIVE' | 'UPCOMING' | 'COMPLETED';

const tabs = [
  { id: 'LIVE', label: 'Live' },
  { id: 'UPCOMING', label: 'Upcoming' },
  { id: 'COMPLETED', label: 'Past' },
];

export function MeetingsPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<Tab>('LIVE');
  const { live, upcoming, completed } = useMeetings();

  const tabsWithCount = tabs.map((t) => ({
    ...t,
    count: t.id === 'LIVE' ? live.length : t.id === 'UPCOMING' ? upcoming.length : completed.length,
  }));

  const displayed =
    activeTab === 'LIVE' ? live : activeTab === 'UPCOMING' ? upcoming : completed;

  return (
    <div className="flex flex-col gap-0">
      <TabBar
        tabs={tabsWithCount}
        activeTab={activeTab}
        onTabChange={(id) => setActiveTab(id as Tab)}
        className="mb-5"
      />
      <MeetingsList
        meetings={displayed}
        onMeetingClick={(id) => navigate(`/meetings/${id}`)}
        emptyMessage={`No ${activeTab.toLowerCase()} meetings`}
      />
    </div>
  );
}
