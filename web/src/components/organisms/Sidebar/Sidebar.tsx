import { NavLink } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  homeOutline,
  micOutline,
  calendarOutline,
  settingsOutline,
  flashOutline,
} from 'ionicons/icons';
import { RootState } from '../../../store';
import { logout } from '../../../store/authSlice';
import { Avatar } from '../../atoms/Avatar/Avatar';
import { IonIcon } from '../../atoms/IonIcon/IonIcon';

const navItems = [
  { to: '/', label: 'Home', icon: homeOutline, exact: true },
  { to: '/meetings', label: 'Meetings', icon: micOutline, exact: false },
  { to: '/calendar', label: 'Calendar', icon: calendarOutline, exact: false },
  { to: '/settings', label: 'Settings', icon: settingsOutline, exact: false },
];

export function Sidebar() {
  const dispatch = useDispatch();
  const user = useSelector((s: RootState) => s.auth.user);

  return (
    <aside className="flex flex-col h-full w-60 bg-surface border-r border-border">
      {/* Logo */}
      <div className="flex items-center gap-2 px-5 py-5 border-b border-border">
        <IonIcon icon={flashOutline} size={24} className="text-primary" />
        <span className="font-bold text-text-primary text-lg">DoubleChief</span>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-3 overflow-y-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.exact}
            className={({ isActive }) =>
              `flex items-center gap-3 px-5 py-3 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-primary/10 text-primary border-r-2 border-primary'
                  : 'text-text-secondary hover:bg-surface-elevated hover:text-text-primary'
              }`
            }
          >
            <IonIcon icon={item.icon} size={20} />
            {item.label}
          </NavLink>
        ))}
      </nav>

      {/* User + logout */}
      <div className="border-t border-border p-4">
        {user && (
          <div className="flex items-center gap-3 mb-3">
            <Avatar firstName={user.firstName} lastName={user.lastName} size="sm" />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-text-primary truncate">
                {user.firstName} {user.lastName}
              </p>
              <p className="text-xs text-text-muted truncate">{user.email}</p>
            </div>
          </div>
        )}
        <button
          onClick={() => dispatch(logout())}
          className="w-full text-left text-sm text-error hover:text-red-400 transition-colors py-1"
        >
          Sign Out
        </button>
      </div>
    </aside>
  );
}
