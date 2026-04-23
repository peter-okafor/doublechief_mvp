import { flashOutline } from 'ionicons/icons';
import { Button } from '../../atoms/Button/Button';
import { IonIcon } from '../../atoms/IonIcon/IonIcon';

interface TopBarProps {
  title: string;
  onJoinNow: () => void;
  pendingActionItems?: number;
}

export function TopBar({ title, onJoinNow, pendingActionItems }: TopBarProps) {
  return (
    <header className="flex items-center justify-between px-6 py-4 border-b border-border bg-surface">
      <h1 className="text-xl font-bold text-text-primary">{title}</h1>
      <div className="flex items-center gap-3">
        {pendingActionItems !== undefined && pendingActionItems > 0 && (
          <span className="flex items-center gap-1.5 text-xs text-text-muted">
            <span className="bg-error text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
              {pendingActionItems}
            </span>
            <span>pending actions</span>
          </span>
        )}
        <Button onClick={onJoinNow} className="text-sm flex items-center gap-1.5">
          <IonIcon icon={flashOutline} size={16} />
          Join Now
        </Button>
      </div>
    </header>
  );
}
