import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { calendarOutline, flashOutline } from 'ionicons/icons';
import { RootState } from '../store';
import { logout, updateUser } from '../store/authSlice';
import { calendarService } from '../services/calendarService';
import { Avatar } from '../components/atoms/Avatar/Avatar';
import { Button } from '../components/atoms/Button/Button';
import { IonIcon } from '../components/atoms/IonIcon/IonIcon';

export function SettingsPage() {
  const dispatch = useDispatch();
  const user = useSelector((s: RootState) => s.auth.user);
  const [calendarConnected, setCalendarConnected] = useState(user?.googleCalendarConnected ?? false);
  const [calLoading, setCalLoading] = useState(false);

  useEffect(() => {
    calendarService.getStatus().then(({ data }) => {
      setCalendarConnected(data.connected);
      dispatch(updateUser({ googleCalendarConnected: data.connected }));
    }).catch(() => {});
  }, [dispatch]);

  const handleConnectCalendar = async () => {
    setCalLoading(true);
    try {
      const { data } = await calendarService.getAuthUrl();
      window.location.href = data.url;
    } finally { setCalLoading(false); }
  };

  const handleDisconnectCalendar = async () => {
    await calendarService.disconnect();
    setCalendarConnected(false);
    dispatch(updateUser({ googleCalendarConnected: false }));
  };

  return (
    <div className="flex flex-col gap-6 max-w-lg">
      {/* Profile */}
      <div className="card p-5">
        <h3 className="text-xs font-bold text-text-muted uppercase tracking-wider mb-4">Profile</h3>
        {user && (
          <div className="flex items-center gap-4">
            <Avatar firstName={user.firstName} lastName={user.lastName} size="lg" />
            <div>
              <p className="text-text-primary font-semibold text-lg">{user.firstName} {user.lastName}</p>
              <p className="text-text-muted text-sm">{user.email}</p>
            </div>
          </div>
        )}
      </div>

      {/* Integrations */}
      <div className="card p-5">
        <h3 className="text-xs font-bold text-text-muted uppercase tracking-wider mb-4">Integrations</h3>
        <div className="flex items-center gap-3">
          <IonIcon icon={calendarOutline} size={24} className="text-text-secondary" />
          <div className="flex-1">
            <p className="text-sm font-medium text-text-primary">Google Calendar</p>
            <p className="text-xs text-text-muted mt-0.5">
              {calendarConnected ? 'Connected — syncing your events' : 'Connect to sync your meetings'}
            </p>
          </div>
          {calendarConnected ? (
            <Button variant="ghost" className="text-xs px-3 py-1.5" onClick={handleDisconnectCalendar}>
              Disconnect
            </Button>
          ) : (
            <Button className="text-xs px-3 py-1.5" loading={calLoading} onClick={handleConnectCalendar}>
              Connect
            </Button>
          )}
        </div>
      </div>

      {/* About */}
      <div className="card p-5">
        <h3 className="text-xs font-bold text-text-muted uppercase tracking-wider mb-4">About</h3>
        <div className="flex items-center gap-3">
          <IonIcon icon={flashOutline} size={24} className="text-primary" />
          <div className="flex-1">
            <p className="text-sm font-medium text-text-primary">DoubleChief v1</p>
            <p className="text-xs text-text-muted mt-0.5">Meeting transcription & AI action items</p>
          </div>
          <span className="text-xs text-text-muted">1.0.0</span>
        </div>
      </div>

      {/* Sign out */}
      <Button
        variant="danger"
        className="w-full justify-center"
        onClick={() => dispatch(logout())}
      >
        Sign Out
      </Button>
    </div>
  );
}
